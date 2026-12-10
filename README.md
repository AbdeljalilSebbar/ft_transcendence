*This project has been created as part of the 42 curriculum by ahbilla, sidrissi, slimane, bbenaali, abdsebba.*

# Nataalmo — Collaborative Peer Learning Platform

**Nataalmo** (*"We Learn Together"*) is a web platform built to help students learn and collaborate together. Students can organize study sessions, connect with peers, chat in real time, create and take quizzes, and use AI tools for quiz summaries and chat moderation.

---

## 1. Description

At 42, learning depends on peer-to-peer collaboration. Chat apps are useful for quick messages, but they make it hard to organize study groups, share study documents, or test knowledge together.

**Nataalmo** brings everything together in one web app:
* **Peer Study Sessions:** Create online or in-person study sessions, limit seats, upload study files, invite friends, and leave star reviews.
* **Real-Time Chat & Friends Network:** Connect with peers, see who is online, and chat live over WebSockets.
* **Quizzes & AI Tools:** Create quizzes, get instant scores, export PDFs, and generate short AI summaries or text corrections.
* **Community Feed:** Share posts, comment, and like content with other students.

---

## 2. Team Information

| Member | 42 Login | Role | Responsibilities |
|---|---|---|---|
| **Ahmed Billa** | `ahbilla` | **Product Owner (PO)** | Product vision, backlog priorities, study sessions system, notifications & reminders, PWA setup, UI components. |
| **Soufiane Idrissi** | `sidrissi` | **Project Manager (PM)** | Sprint planning, team coordination, friends/connections system, search & filters, browser testing. |
| **Soulaimane Limane** | `slimane` | **Technical Lead** | System architecture, Next.js full-stack setup, WebSocket server & live chat, Public API, quiz engine, AI summary & moderation. |
| **Abdeljalil Sebbar** | `abdsebba` | **Developer** | Docker & Nginx setup, user profiles & settings, private file uploads, activity dashboard. |
| **Brahim Benaali** | `bbenaali` | **Developer** | Authentication (Credentials & Google OAuth), Email 2FA, middleware guards, community feed. |

---

## 3. Project Management

* **Work Organization:** Features were split by module across all 5 members. We met regularly (twice a week) to review progress, resolve blockers, and test integrations together.
* **Project Tracking Tools:** GitHub Issues and project boards to track tasks (`Todo`, `In Progress`, `Done`), with Pull Requests and peer code reviews before merging.
* **Communication:** Dedicated Discord server with channels for backend/API, frontend UI, database changes, and Docker deployment.

---

## 4. Technical Stack

```
┌──────────────────────────────────────────────────────────┐
│ Docker Network (tranc-net)                               │
│                                                          │
│  nginx (8443:443 HTTPS) ──▶ nextjs (3000, App + WS /ws)  │
│                                      │                   │
│                                      ▼                   │
│  nextjs ─────────────────▶ mariadb (3306, DB Volume)    │
└──────────────────────────────────────────────────────────┘
```

* **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS — chosen for fast UI development, responsive design, and SSR support.
* **Backend & Real-Time:** Next.js Route Handlers (`app/api/`) + custom Node.js server (`server.ts`) with `ws` on `/ws` — chosen so frontend, REST API, and WebSockets share the same codebase and TypeScript types.
* **Database & ORM:** MariaDB managed with Prisma ORM — chosen because our data is relational (users, friends, sessions, quizzes, chat) and Prisma prevents SQL injection and keeps schema types safe.
* **Auth & Security:** NextAuth.js v5 (Bcrypt password hashing, Google OAuth 2.0, Email OTP 2FA), HTTPS via Nginx reverse proxy on port `8443`, and Upstash Redis rate limiting (`proxy.ts`).
* **AI Services:** Groq API (for quiz summary streaming and text correction) and OpenAI Moderation API (for chat moderation).

---

## 5. Database Schema

Defined in `prisma/schema.prisma` (MariaDB):

* **`users`:** `id` (UUID), `email`, `passwordHash`, `googleId`, `firstName`, `lastName`, `avatarUrl`, `twoFauth`, `twoFAvalid`, `lastSeenAt` — stores user accounts and profile info.
* **`sessions`, `session_participants`, `session_reviews`:** `id` (Int), `title`, `mode` (`online`/`presentiel`), `date`, `time`, `capacity`, `documentUrl`, `hostId` (FK to `users`), `rating` (1–5) — manages study sessions, bookings, and reviews.
* **`chat_messages`:** `id` (BigInt), `sender_id`, `receiver_id`, `message_text`, `is_read` (Boolean), `status` (`ALLOW`/`WARNING`/`BLOCK`), `created_at` — stores 1-on-1 chat history.
* **`connection`:** `id`, `senderId`, `receiverId`, `status` (`PENDING`/`ACCEPTED`/`REJECTED`/`REMOVED`) — tracks friend requests and friendships.
* **`quizzes` & `quizzes_attempts`:** `id` (UUID), `creator_id`, `QuizTitle`, `questions_payload`, `right_answers`, `ai_feedback`, `score` — stores quizzes and user scores.
* **`posts`, `post_comments`, `post_likes`:** `id`, `authorId`, `content`, `image`, `createdAt` — stores community feed posts and interactions.
* **`Notification`:** `id`, `userId`, `type` (`VarChar(50)`), `message`, `isRead`, `createdAt` — stores user alerts.
* **`apiKeys`:** `id`, `userID`, `RawKey`, `HashKey`, `ValidKey`, `expired_date` — stores Public API keys.
* **`activity_logs`:** `id`, `userId`, `action`, `description`, `createdAt` — tracks user actions for analytics.

---

## 6. Features List

* **Authentication & Security (`bbenaali`):** Email/password signup & login with Bcrypt, Google OAuth 2.0, Email 2FA (6-digit OTP), and protected routes via `proxy.ts`.
* **User Profiles & Settings (`abdsebba`):** Edit profile info, skills, avatar, and cover image; view public peer profiles and online status.
* **Peer Study Sessions (`ahbilla`):** Create, edit, and delete study sessions (virtual or in-person), reserve seats with capacity limits, attach PDF/DOC files, invite peers, and submit 5-star reviews.
* **Friends & Connections (`sidrissi`):** Send, accept, decline, and remove friend requests, view suggestions, and search peers with filters.
* **Real-Time 1-on-1 Chat (`slimane`):** Live messaging over WebSockets (`/ws`), read receipts, in-chat message search, and AI content moderation.
* **Quizzes & AI Assistance (`slimane`):** Build quizzes (single choice, multiple choice, yes/no), instant grading, PDF export, streaming AI quiz summaries, and text correction.
* **Public API (`slimane`):** Generate and revoke API keys (`/ApiKey`), view API docs, and interact with quizzes via `/api/publicQuiz` with rate limiting.
* **Notifications & PWA (`ahbilla`):** Real-time notification dropdown for create/update/delete events + session reminders, plus installable PWA with offline fallback (`/offline`).
* **Community Feed (`bbenaali`):** Create posts, like, and comment on the `/dashboard` page.
* **Activity Logs (`abdsebba`):** View personal learning activity logs on the user profile.

---

## 7. Modules & Point Calculation

The 42 subject (`ft_transcendence` v21.2) requires at least **14 points** (Major = 2 pts, Minor = 1 pt). We implemented **19 modules** for a total of **26 points** (7 Major + 12 Minor).

### Web Modules

1. **Major — Use a framework for both the frontend and backend (2 pts)**
   * *Why:* Using one full-stack framework keeps frontend pages and backend API routes unified with shared TypeScript types.
   * *How:* Next.js 16 App Router handles React UI pages (`app/`), REST API endpoints (`app/api/`), and works with our custom Node.js server (`server.ts`).

2. **Major — Implement real-time features using WebSockets (2 pts)**
   * *Why:* Peer chat and friend invites need instant updates without polling the server.
   * *How:* Custom `ws` WebSocket server on `/ws` inside `server.ts`, supporting multiple tabs per user, automatic reconnects, and session cookie authentication.

3. **Major — Allow users to interact with other users (2 pts)**
   * *Why:* Social interaction is the core of peer learning at 42.
   * *How:* 1-on-1 chat (`app/(main)/chat/`), user profiles (`app/(main)/profile/[id]/`), friends system (`app/(main)/connections/`), community posts (`app/(main)/dashboard/`), and session reviews.

4. **Major — Public API with secured API key, rate limiting, docs, and 5+ endpoints (2 pts)**
   * *Why:* Lets external scripts or tools interact with platform quizzes safely without exposing database credentials.
   * *How:* Key generation & management at `/ApiKey` (`app/api/apikey/route.ts`), Upstash Redis rate limiting (`429` status in `proxy.ts`), interactive docs at `/ApiKey`, and 6 endpoints: `GET/POST/PUT/DELETE /api/publicQuiz` and `GET/POST /api/publicQuiz/[id]`.

5. **Minor — Use an ORM for the database (1 pt)**
   * *Why:* Keeps database queries type-safe, prevents SQL injection, and simplifies schema sync.
   * *How:* Prisma ORM (`prisma/schema.prisma`, `lib/prisma.ts`) connected to MariaDB with relational models and `$transaction` support.

6. **Minor — Complete notification system for all creation, update, and deletion actions (1 pt)**
   * *Why:* Students need immediate alerts when sessions or friend requests are created, updated, or cancelled.
   * *How:* Database-backed notifications (`app/api/notifications/route.ts`, `services/sessionNotification.service.ts`) and navbar dropdown (`components/ui/NotificationDropdown.tsx`) with unread badge, mark-as-read, and pre-session reminders.

7. **Minor — Server-Side Rendering (SSR) for improved performance and SEO (1 pt)**
   * *Why:* Improves initial page load speed and metadata rendering.
   * *How:* Next.js App Router renders pages and metadata (`app/layout.tsx`, `app/(main)/sessions/page.tsx`) on the server.

8. **Minor — Progressive Web App (PWA) with offline support and installability (1 pt)**
   * *Why:* Allows students to install the app and view cached content even with unstable Wi-Fi.
   * *How:* Manifest (`app/manifest.ts`, `public/manifest.json`), service worker caching (`public/sw.js`), offline indicator (`components/pwa/PwaRegister.tsx`), and fallback page (`app/offline/page.tsx`).

9. **Minor — Custom-made design system with reusable components (1 pt)**
   * *Why:* Ensures consistent UI across all pages without bloated external UI libraries.
   * *How:* 35+ reusable components in `components/ui/` (`button`, `input`, `Toast`, `ConfirmDialog`, `Skeleton`, `Spinner`, `Tabs`, `Switch`, `Divider`, `Select`, `avatar`, `alert`, etc.) with Tailwind color tokens (`app/globals.css`).

10. **Minor — Implement advanced search functionality with filters, sorting, and pagination (1 pt)**
    * *Why:* Helps students quickly find relevant study sessions and peers.
    * *How:* Multi-filter session search (text, mode, date, seats) with sorting and pagination (`app/(main)/sessions/page.tsx`, `app/api/sessions/route.ts`), plus peer search (`app/(main)/search/page.tsx`) and in-chat message search.

11. **Minor — File upload and management system (1 pt)**
    * *Why:* Students need to upload profile avatars, post images, and session study PDFs safely.
    * *How:* Client & server file type/size validation (`lib/upload.ts`), loading indicators, preview modal (`components/ui/FilePreviewModal.tsx`), delete support, private media endpoint (`/api/private-images/[...path]`), and session file serving (`/uploads/` in `server.ts`).

12. **Minor — Support for additional browsers (1 pt)**
    * *Why:* Students use different browsers across macOS, Linux, and Windows.
    * *How:* Tested across Google Chrome, Mozilla Firefox, Apple Safari, and Microsoft Edge with responsive CSS layouts.

### User Management & Organization Modules

13. **Major — Standard user management and authentication (2 pts)**
    * *Why:* Core requirement for student accounts, profiles, and access control.
    * *How:* Bcrypt password hashing, NextAuth.js JWT sessions (`auth.ts`, `lib/auth.ts`), profile/avatar editing (`app/(main)/settings/`), online presence (`lastSeenAt`), and friend status.

14. **Minor — Implement remote authentication with OAuth 2.0 (1 pt)**
    * *Why:* Lets students sign in quickly using their existing Google account.
    * *How:* Google OAuth 2.0 via NextAuth.js (`auth.ts`) with automatic account creation or email linking.

15. **Minor — Implement a complete 2FA system (1 pt)**
    * *Why:* Protects accounts even if a user's password is compromised.
    * *How:* 6-digit Email OTP challenge (`app/(auth)/verify-2fa/page.tsx`, `app/api/auth/verify-2fa/route.ts`) hashed with Bcrypt, 5-minute expiry, and 5-attempt lockout enforced in `proxy.ts`.

16. **Minor — User activity analytics and insights dashboard (1 pt)**
    * *Why:* Helps students track their study participation and quiz progress.
    * *How:* Personal activity history is displayed on the user's profile through the activity logs component (`components/ui/activiteLogs.tsx`).

17. **Major — An organization system (2 pts)**
    * *Why:* Replaces messy chat coordination with structured peer study groups.
    * *How:* Create, edit, and delete study sessions (`app/(main)/sessions/`, `app/api/sessions/`), join/leave with seat limits, invite users, attach documents, and review sessions.

### Artificial Intelligence Modules

18. **Major — Implement a complete LLM system interface (2 pts)**
    * *Why:* Gives students quick conceptual summaries and grammar help on quizzes without blocking the UI.
    * *How:* `/api/ai/summarize` and `/api/ai/correct` connected to Groq LLM API with streaming responses (`ReadableStream`) and rate limiting (`services/ai.service.ts`).

19. **Minor — Content moderation AI (1 pt)**
    * *Why:* Keeps peer chat respectful and safe from abusive messages.
    * *How:* WebSocket messages pass through OpenAI Moderation API in `server.ts`: safe messages (`ALLOW`), sensitive messages hidden behind a reveal warning (`WARNING`), and harmful messages blocked (`BLOCK`).

### Points Summary

| Category | Major (2 pts) | Minor (1 pt) | Subtotal |
|---|:---:|:---:|:---:|
| Web | 4 | 8 | 16 pts |
| User Management & Organization | 2 | 3 | 7 pts |
| AI | 1 | 1 | 3 pts |
| **Total** | **7** | **12** | **26 pts** *(minimum required: 14)* |

---

## 8. Instructions (Installation & Execution)

### Prerequisites
* Docker & Docker Compose
* `make`

### Setup & Run
1. Clone the repository and create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in database credentials, `AUTH_SECRET`, Google OAuth keys, Upstash Redis keys, AI keys (`GROK_KEY`, `OPENAI_API_KEY`), and email/SMTP settings (`BREVO_API_KEY`).

2. Build and launch all containers with one command:
   ```bash
   make
   ```

3. Access the platform:
   * **Web App:** `https://localhost:8443`

### Notes on Expected Browser Console Messages
* **Self-Signed SSL Certificate (`An SSL certificate error occurred when fetching the script.`):** Because the local Nginx reverse proxy uses a self-signed SSL certificate (`docker/nginx/Dockerfile`), the browser may log this message when registering `/sw.js` on `https://localhost:8443`. It is expected and does not affect normal app functionality.
* **WebSocket Auth Rejection (`WebSocket connection to 'wss://localhost:8443/ws' failed:`):** Our WebSocket server (`server.ts`) intentionally rejects unauthenticated, unverified-2FA, or invalid handshake requests with `401 Unauthorized`. When that happens (or during a container restart), the browser catches the rejected handshake and logs this message.

### Makefile Commands
* `make` / `make up` — Build images and start all containers
* `make down` — Stop containers
* `make logs` — View container logs
* `make clean` — Stop containers and remove volumes
* `make fclean` — Remove containers, volumes, networks, and unused images
* `make re` — Rebuild everything from scratch

---

## 9. Resources & AI Usage

### References

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth.js Documentation](https://authjs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [ws (WebSocket) Library](https://github.com/websockets/ws)
- [OpenAI Moderation API](https://platform.openai.com/docs/guides/moderation)
- [Groq API Documentation](https://console.groq.com/docs)
- [Next.js vs React – freeCodeCamp](https://www.freecodecamp.org/news/next-vs-react/)
- [Next.js Full-Stack Web Applications – Muhammed Essa](https://www.youtube.com/watch?v=hDWzad611Qs&list=PLMYF6NkLrdN_Ydpp2wqUG_A7iRm5TPb-T)
- [Node.js Installation with NVM](https://github.com/nvm-sh/nvm)
- [Learn Prisma in 60 Minutes – Web Dev Simplified](https://www.youtube.com/watch?v=RebA5J-rlwg)
- [Next.js Custom Server](https://nextjs.org/docs/app/guides/custom-server)
- [TypeScript – Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html)
- [SWR – Vercel](https://vercel.com/oss/swr)
- [Next.js – Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [Next.js vs React – UXPin](https://www.uxpin.com/studio/blog/nextjs-vs-react/)
- [Prisma ORM – Error Reference](https://www.prisma.io/docs/orm/v7/reference/error-reference)
- [Prisma ORM – Client Reference](https://www.prisma.io/docs/orm/reference/orm-client#where)
- [Prisma ORM – Query Options](https://mintlify.wiki/prisma/prisma/api/query-options)
- [Prisma ORM – CRUD Methods](https://mintlify.wiki/prisma/prisma/api/crud-methods)
- [Prisma ORM – Generators](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/generators)
- [Learn Prisma ORM](https://youtu.be/CYH04BJzamo)
- [Prisma ORM with MySQL – Quickstart](https://www.prisma.io/docs/v7/prisma-orm/quickstart/mysql)
- [ws – API Documentation](https://github.com/websockets/ws/blob/master/doc/ws.md)
- [WebSocket Implementation with Next.js](https://dev.to/addwebsolutionpvtltd/websocket-implementation-with-nextjs-nodejs-react-in-one-app-gb6)
- [WebSockets Explained – WittCode](https://www.youtube.com/watch?v=EsRHaG8pBeI)
- [What is WebSocket and How It Works – Bit Byte Talks](https://www.youtube.com/watch?v=XgGpWeeQRsQ)
- [Learn Socket.io in 30 Minutes – Web Dev Simplified](https://www.youtube.com/watch?v=ZKEqqIO7n-k)
- [WebSockets: Real-time Communication Between Clients and Servers](https://talent500.com/blog/websockets-real-time-communication-between-clients-and-servers/)
- [Many-to-Many Relationships – Datensen](https://www.datensen.com/blog/er-diagram/many-to-many-relationships/)
- [SQLBolt – Learn SQL](https://sqlbolt.com/)
- [Merise Method – ManageEngine](https://www.manageengine.com/fr/blog/general/methode-merise-comprendre-les-differents-modeles-de-donnees.html)
- [Diffie-Hellman Key Exchange](https://www.youtube.com/watch?v=85oMrKd8afY)
- [Protocol Explorer](https://protocol-explorer-alpha.vercel.app/)
- [Bearer Token Authentication – Postman](https://blog.postman.com/what-is-a-bearer-token/)
- [Cryptography Basics – YouTube Playlist](https://www.youtube.com/playlist?list=PL7d8iOq_0_CWAfs_z4oQnCuVc6yr7W5Fp)
- [TCP Three-Way Handshake](https://networkwalks.com/tcp-3-way-handshake-process/)
- [OSI Model – GitConnected](https://levelup.gitconnected.com/osi-model-the-conceptual-architecture-of-network-communication-d37115e0c49c)
- [SSL/TLS Handshake – SSL Dragon](https://www.ssldragon.com/blog/tls-handshake/)
- [SSL/TLS Handshake – Sematext](https://sematext.com/glossary/ssl-tls-handshake/)
- [NGINX – Reverse Proxy](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)


### AI Usage Disclosure
In line with Chapter I of the subject, AI assistants were mainly used as learning and debugging support tools:
* **Learning New Concepts:** Understanding technical concepts that were new to us, how they work, and how to apply them in our project.
* **Understanding Syntax and Functions:** Learning the syntax and usage of certain functions, APIs, and tools that we had not worked with before.
* **Basic UI Debugging:** Getting help with simple UI issues and understanding possible ways to fix them.
* **Understanding Error Messages:** Interpreting errors that we did not understand, identifying their possible causes, and learning how to resolve them.

AI was used to support our learning process. We reviewed and tested the solutions and made sure we understood the changes before applying them.

---

## 10. Individual Contributions & Challenges

* **Ahmed Billa (`ahbilla`):** Implemented Peer Study Sessions (creation, seat capacity locking, file uploads, reviews), notification dropdown & reminders, PWA setup, and UI components.
  * *Challenge:* Avoiding race conditions when multiple students book the last seat of a session and serving newly uploaded session PDFs in Next.js production mode — solved with Prisma transactions and `/uploads/` serving in `server.ts`.
* **Soufiane Idrissi (`sidrissi`):** Implemented the "My Network" connections system, real-time invite/accept updates over WebSockets, search & filters, and cross-browser testing.
  * *Challenge:* Keeping bidirectional friendship states (`PENDING`/`ACCEPTED`/`REJECTED`) synced live in the UI and handling WebSocket reconnection cleanly.
* **Soulaimane Limane (`slimane`):** Built the custom WebSocket server (`server.ts`), 1-on-1 chat, quiz builder & scoring, Public API (`/api/publicQuiz`, `/ApiKey`), AI quiz streaming summary, and AI chat moderation.
  * *Challenge:* Authenticating WebSocket connections behind Nginx HTTPS (`__Secure-authjs.session-token`) and streaming LLM responses smoothly with rate limiting.
* **Abdeljalil Sebbar (`abdsebba`):** Set up Docker Compose & Nginx SSL proxy, built user profiles, account settings, secure private image serving (`/api/private-images`), and dashboard activity logs.
  * *Challenge:* Resolving Nginx WebSocket upgrade proxying and keeping container `.next` builds isolated from host macOS bind mounts.
* **Brahim Benaali (`bbenaali`):** Implemented Credentials & Google OAuth authentication, 2FA Email OTP verification, middleware route protection (`proxy.ts`), and the community feed (posts, comments, likes).
  * *Challenge:* Enforcing 2FA verification server-side inside `proxy.ts` and `server.ts` so unverified users cannot bypass 2FA via direct URLs or WebSockets.
