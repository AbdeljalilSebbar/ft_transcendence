import "dotenv/config";
import { createServer } from "http";
import { createReadStream, existsSync, statSync } from "fs";
import path from "path";
import { parse } from "url";
import next from "next";
import { WebSocket, WebSocketServer } from "ws";
import { z } from "zod";
import { UpdateRead, CreateMsg } from "./services/chat.service";
import { prisma } from "./lib/prisma";
import { checkMessage } from "./lib/ai_moderation";
import { parseCookie } from "next/dist/compiled/@edge-runtime/cookies";
import { getToken } from "next-auth/jwt";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

const RegisterSchema = z
  .object({
    type: z.literal("register"),
    sessionId: z.string().trim().uuid().optional(),
    sessionUserId: z.string().trim().uuid().optional(),
  })
  .refine((data) => Boolean(data.sessionId ?? data.sessionUserId), {
    message: "Missing user session ID",
  });

const CreateMsgWsSchema = z.object({
  send_id: z.string().trim().uuid(),
  reciver_id: z.string().trim().uuid(),
  Msg: z.string().trim().min(1).max(200),
  clientTempId: z.string().max(100).optional(),
});

const UpdateReadWsSchema = z.object({
  send_id: z.string().trim().uuid(),
  reciver_id: z.string().trim().uuid(),
});

const connectedClients = new Map<string, Set<WebSocket>>();

function safeSend(ws: WebSocket | undefined, data: unknown) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(typeof data === "string" ? data : JSON.stringify(data));
  }
}

function addClient(id: string, ws: WebSocket) {
  let set = connectedClients.get(id);
  if (!set) {
    set = new Set<WebSocket>();
    connectedClients.set(id, set);
  }
  set.add(ws);
}

function removeClient(id: string, ws: WebSocket) {
  const set = connectedClients.get(id);
  if (!set) return;
  set.delete(ws);
  if (set.size === 0) {
    connectedClients.delete(id);
  }
}

function sendtoUserWss(id: string, data: unknown, notIn?: WebSocket) {
  const setUser = connectedClients.get(id);
  if (!setUser) return;
  for (const ele of setUser) {
    if (ele === notIn) continue;
    if (ele.readyState === WebSocket.OPEN) {
      safeSend(ele, data);
    } else if (ele.readyState === WebSocket.CLOSING || ele.readyState === WebSocket.CLOSED) {
      setUser.delete(ele);
    }
  }
  if (setUser.size === 0) {
    connectedClients.delete(id);
  }
}


app.prepare().then(() => {
  const upgradeHandler = app.getUpgradeHandler();

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  const server = createServer(async (req, res) => {
    try {
      const cleanUrl = decodeURIComponent((req.url || "").split("?")[0]);
      if (cleanUrl.startsWith("/uploads/")) {
        const token = await getToken({
          req: req as any,
          secret: process.env.AUTH_SECRET,
          secureCookie:
            req.headers["x-forwarded-proto"] === "https" ||
            Boolean(req.headers.cookie?.includes("__Secure-authjs.session-token")),
        });
        if (!token?.sub) {
          res.statusCode = 401;
          res.end("Unauthorized");
          return;
        }
        const filePath = path.join(process.cwd(), "public", cleanUrl);
        if (filePath.startsWith(uploadsDir + path.sep) && existsSync(filePath) && statSync(filePath).isFile()) {
          if (filePath.endsWith(".pdf")) res.setHeader("Content-Type", "application/pdf");
          createReadStream(filePath).pipe(res);
          return;
        }
      }
      handler(req, res);
    } catch (error) {
      res.statusCode = 500;
      res.end("Internal Server Error");
    }
  });

  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", (ws: WebSocket) => {
    let currentSessionId: string | null = null;

    ws.on("message", async (msg: any) => {
      let ObjMsg: any;
      try {
        ObjMsg = JSON.parse(msg.toString());
      } catch {
        safeSend(ws, { type: "error", message: "Invalid JSON payload" });
        return;
      }

      if (ObjMsg.type === "register") {
        const parsed = RegisterSchema.safeParse(ObjMsg);
        if (!parsed.success) {
          safeSend(ws, { type: "error", message: "Invalid registration payload" });
          return;
        }
        const id = String(parsed.data.sessionId ?? parsed.data.sessionUserId);
        const authUserId = (ws as any).authUserId;
        if (!authUserId || id != authUserId) {
          safeSend(ws, { type: "error", message: "Forbidden: Session ID mismatch" });
          ws.close(1008, "Policy Violation");
          return;
        }
        if (id) {
          const user = await prisma.users.findFirst({ where: { id: id }, select: { id: true } });
          if (!user) {
            safeSend(ws, { type: "error", message: "User not found" });
            ws.close(1000, "User not found");
            return;
          }
        }
        if (currentSessionId && currentSessionId !== id) {
          removeClient(currentSessionId, ws);
        }
        currentSessionId = id;
        addClient(id, ws);
        safeSend(ws, {
          type: "registered",
          userId: id,
          connections: connectedClients.get(id)?.size ?? 1,
        });
      }

      else if (ObjMsg.type === "connection_action") {
        if (!currentSessionId) {
          safeSend(ws, { type: "error", message: "WebSocket client must register first" });
          return;
        }
        try {
          const { receiverId, action, connectionData } = ObjMsg.payload || {};
          if (!receiverId || !action) {
            safeSend(ws, { type: "error", message: "Invalid connection_action payload" });
            return;
          }
          sendtoUserWss(String(receiverId), {
            type: "connection_update",
            payload: { action, data: connectionData },
          });
        } catch (error) {
          safeSend(ws, { type: "error", message: "Failed to forward connection action" });
        }
      }

      else if (ObjMsg.type === "Create msg") {
        if (!currentSessionId) {
          safeSend(ws, { type: "error", message: "WebSocket client must register first" });
          return;
        }
        const parsed = CreateMsgWsSchema.safeParse(ObjMsg.payload);
        if (!parsed.success) {
          safeSend(ws, { type: "error", message: "Invalid message payload" });
          return;
        }
        const { send_id, reciver_id, Msg, clientTempId } = parsed.data;
        if (send_id !== currentSessionId) {
          safeSend(ws, { type: "error", message: "Unauthorized sender ID" });
          return;
        }
        try {
          const check_msg = await checkMessage(Msg);
          let status: string = "ALLOW"
          if (check_msg.decision == "BLOCK") {
            safeSend(ws, {
              type: "msg blocked",
              clientTempId,
              message: check_msg.reason || "Message blocked by moderation",
            });
            status = "BLOCK";
          }
          else if (check_msg.decision == "WARNING")
            status = "WARNING";
          const saveData = await CreateMsg(send_id, reciver_id, Msg, status);
          const createdAtIso = saveData.created_at
            ? new Date(saveData.created_at).toISOString()
            : new Date().toISOString();

          const payload = {
            type: "send Msg",
            id: saveData.id.toString(),
            clientTempId,
            sender_id: saveData.sender_id,
            reciver_id,
            message_text: saveData.message_text,
            is_read: saveData.is_read ?? false,
            status: saveData.status ?? status,
            created_at: createdAtIso,
            users_chat_messages_sender_idTousers:
              saveData.users_chat_messages_sender_idTousers ?? {
                firstName: null,
                lastName: null,
                avatarUrl: "/default_profile.png",
              },
          };
          if (status != "BLOCK") {
            sendtoUserWss(reciver_id, payload);
            sendtoUserWss(send_id, payload);
          }
        } catch (error) {
          safeSend(ws, { type: "error", message: "failed to insert data" });
        }
      }

      else if (ObjMsg.type === "update to read") {
        if (!currentSessionId) {
          safeSend(ws, { type: "error", message: "WebSocket client must register first" });
          return;
        }
        const parsed = UpdateReadWsSchema.safeParse(ObjMsg.payload);
        if (!parsed.success) {
          safeSend(ws, { type: "error", message: "Invalid read receipt payload" });
          return;
        }
        const { send_id, reciver_id } = parsed.data;
        if (reciver_id !== currentSessionId) {
          safeSend(ws, { type: "error", message: "Unauthorized receiver ID" });
          return;
        }
        try {
          await UpdateRead(send_id, reciver_id);
          sendtoUserWss(
            reciver_id,
            {
              type: "read Msg",
              sender_id: send_id,
              reciver_id,
            },
            ws,
          );
        } catch (error) {
          safeSend(ws, { type: "error", message: "failed to update read status" });
        }
      }
    });

    ws.on("close", () => {
      if (currentSessionId) {
        removeClient(currentSessionId, ws);
      }
    });

    ws.on("error", (err) => {
      if (currentSessionId) {
        removeClient(currentSessionId, ws);
      }
    });
  });

  server.on("upgrade", async (req, sock, head) => {

    try {

      const { pathname } = parse(req.url || "");

      if (pathname === "/ws") {

        const token = await getToken({
          req: req as any,
          secret: process.env.AUTH_SECRET,
          secureCookie: true
        });
        if (!token || !token.sub) {

          sock.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
          sock.destroy();
          return;
        }
        const userTwoFc = await prisma.users.findFirst({
          where: {
            AND: [
              { id: token.sub },
              { profileCompleted: true }
            ]
          },
          select: { twoFauth: true, twoFAvalid: true }
        });
        if (!userTwoFc || (userTwoFc.twoFauth && !userTwoFc.twoFAvalid)) {
          sock.destroy();
          return;
        }
        wss.handleUpgrade(req, sock, head, (ws: any) => {
          ws.authUserId = token!.sub;
          wss.emit("connection", ws, req);
        });
      } else if (pathname?.startsWith("/_next/")) {
        upgradeHandler(req, sock, head);
      } else {
        sock.destroy();
      }
    } catch (error) {
        sock.destroy();
    }
  });

  server.listen(port, () => {
    console.log(
      `the server is running in port ${port}\nin http://${hostname}:${port}`,
    );
  });
});