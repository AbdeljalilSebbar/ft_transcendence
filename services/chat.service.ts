import { prisma } from "@/lib/prisma";
import { z } from "zod";

const CreateMessageSchema = z.object({
  sender_id: z.string().trim().uuid("sender id must be a valid UUID"),
  reciver_id: z.string().trim().uuid("receiver id must be a valid UUID"),
  content: z.string().trim().min(1, "content message is required").max(200, "content message is too long"),
});

const UpdateReadSchema = z.object({
  sender_id: z.string().trim().uuid("sender id must be a valid UUID"),
  reciver_id: z.string().trim().uuid("receiver id must be a valid UUID"),
});

export async function CreateMsg(sender_id: string, reciver_id: string, content: string , status? : string) {
  const parsed = CreateMessageSchema.safeParse({ sender_id, reciver_id, content });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid message payload");
  }

  return await prisma.chat_messages.create({
    data: {
      sender_id: parsed.data.sender_id,
      receiver_id: parsed.data.reciver_id,
      message_text: parsed.data.content,
      status : status
    },
    include: {
      users_chat_messages_sender_idTousers: {
        select: {
          firstName: true,
          lastName: true,
          avatarUrl: true,
        },
      },
    },
  });
}

export async function UpdateRead(sender_id: string, reciver_id: string) {
  const parsed = UpdateReadSchema.safeParse({ sender_id, reciver_id });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid read receipt payload");
  }

  await prisma.chat_messages.updateMany({
    where: {
      sender_id: { equals: parsed.data.sender_id },
      receiver_id: { equals: parsed.data.reciver_id },
      is_read: { equals: false },
    },
    data: {
      is_read: true,
    },
  });
}
