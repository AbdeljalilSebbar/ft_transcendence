*This project has been created as part of the 42 curriculum by ahbilla, sidrissi, slimane, bbenaali, abdsebba.*

# Nataalmo — Collaborative Peer Learning Platform

<p align="center">
  <strong>Learn Together. Grow Together.</strong>
  <br />
  A collaborative learning platform designed to connect students, encourage peer-to-peer learning, and make knowledge sharing easier.
</p>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Overview](#database-overview)
- [Team & Responsibilities](#team--responsibilities)
- [42 Project Modules](#42-project-modules)
- [Getting Started](#getting-started)
- [Makefile Commands](#makefile-commands)
- [Security](#security)
- [Resources](#resources)
- [AI Usage](#ai-usage)
- [Challenges & Solutions](#challenges--solutions)

---

## About the Project

**Nataalmo** (meaning *"We Learn Together"*) is a full-stack collaborative learning platform developed as part of the 42 `ft_transcendence` project.

The platform aims to create an environment where students can connect, collaborate, organize study sessions, exchange knowledge, and improve their technical skills together.

Traditional communication platforms provide messaging, but they often lack the tools needed to organize collaborative learning effectively.

Nataalmo addresses this by bringing several learning and social features into one integrated platform.

### Our Main Goals

- Encourage peer-to-peer learning and collaboration.
- Make it easier to organize and participate in study sessions.
- Provide real-time communication between students.
- Help students evaluate their knowledge through interactive quizzes.
- Use AI to improve learning experiences and moderate communication.
- Create a structured and secure environment for student communities.

## Key Features

### Authentication & Account Security
- Secure email and password authentication.
- Google OAuth 2.0 integration.
- Email-based Two-Factor Authentication (2FA).
- Protected routes and authenticated sessions.
- Online presence and account management.

### User Profiles & Settings
- Customizable user profiles.
- Profile information and skills management.
- Avatar and cover image uploads.
- Public student profiles.
- Secure private media access.
- Personal activity history.

### Peer Study Sessions
- Create, edit, and manage study sessions.
- Online and in-person sessions.
- Participant capacity management.
- Join and leave sessions.
- Invite other students.
- Upload and share study documents.
- Session reviews and ratings.

### Friends & Connections
- Discover and search for students.
- Send and manage connection requests.
- Accept, reject, and remove connections.
- View online users.
- Real-time connection updates.

### Real-Time Communication
- One-to-one messaging.
- WebSocket-based communication.
- Message read receipts.
- Message search.
- AI-powered content moderation.
- Automatic WebSocket reconnection.

### Quizzes & AI Assistance
- Create and manage interactive quizzes.
- Multiple question types.
- Automatic quiz evaluation.
- Instant scoring and feedback.
- Export quizzes as PDF.
- AI-generated quiz summaries.
- AI-powered text correction.

### Community Feed
- Publish community posts.
- Like posts.
- Comment on posts.
- Interact with other students.

### Notifications & Progressive Web App
- Real-time notifications.
- Session reminders.
- Mark notifications as read.
- Installable Progressive Web App.
- Offline fallback support.

### Public API
- API key generation and management.
- Secured API access.
- Rate limiting.
- API documentation.
- External access to quiz functionality.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js Route Handlers, Node.js |
| Real-Time Communication | WebSockets (`ws`) |
| Database | MariaDB |
| ORM | Prisma |
| Authentication | NextAuth.js v5, Google OAuth 2.0 |
| Security | Bcrypt, HTTPS, Email OTP, Upstash Redis |
| AI Integration | Groq API, OpenAI Moderation API |
| Web Server | Nginx |
| Infrastructure | Docker, Docker Compose |
| Version Control | Git, GitHub |

---

## System Architecture

The application follows a containerized full-stack architecture.

### Architecture Overview

```text
                  CLIENT / BROWSER
                         |
                         | HTTPS
                         | Port 8443
                         |
                  +--------------+
                  |     NGINX    |
                  | Reverse Proxy|
                  |   SSL/TLS    |
                  +--------------+
                         |
                         | HTTP
                         |
                  +--------------+
                  |    NEXT.JS   |
                  |              |
                  |  Frontend    |
                  |  API Routes  |
                  |  Auth        |
                  |  WebSockets  |
                  +--------------+
                         |
                +--------+--------+
                |                 |
                v                 v
         +-------------+   +-------------+
         |   MariaDB   |   | External APIs|
         |  Database   |   | Groq / OpenAI|
         +-------------+   +-------------+

              DOCKER NETWORK
```

### Architecture Components

**Nginx**
- Acts as the reverse proxy.
- Handles HTTPS connections.
- Manages SSL/TLS certificates.
- Forwards requests to the Next.js application.
- Supports WebSocket connection upgrades.

**Next.js Application**
- Renders the frontend using the App Router.
- Provides backend API endpoints.
- Handles authentication and application logic.
- Runs the custom Node.js server for WebSocket communication.

**MariaDB**
- Stores users, sessions, messages, quizzes, notifications, and other application data.
- Uses persistent Docker storage.

**Prisma ORM**
- Manages database models and relationships.
- Provides type-safe database queries.
- Simplifies database operations and transactions.

### Docker Services

| Service | Purpose | Port |
|---|---|---|
| Nginx | HTTPS reverse proxy | 8443 → 443 |
| Next.js | Application and WebSocket server | 3000 |
| MariaDB | Relational database | 3306 |
| phpMyAdmin | Database administration | 8080 |

All services communicate through a dedicated Docker bridge network.

---

## Database Overview

The database schema is defined in `prisma/schema.prisma` and managed through Prisma ORM.

Main entities include:

| Entity | Responsibility |
|---|---|
| Users | Account and profile information |
| Sessions | Study session information |
| Session Participants | Session membership |
| Session Reviews | Student reviews and ratings |
| Chat Messages | Private conversations |
| Connections | Friend relationships |
| Quizzes | Quiz questions and configuration |
| Quiz Attempts | Quiz results and scores |
| Posts | Community publications |
| Post Comments | Community discussions |
| Post Likes | Post interactions |
| Notifications | User notifications |
| API Keys | Public API authentication |
| Activity Logs | User activity tracking |

Relationships and database constraints help maintain data consistency across the platform.

---

## Team & Responsibilities

Nataalmo was developed collaboratively by a team of five students.

| Team Member | 42 Login | Role | Main Responsibilities |
|---|---|---|---|
| Ahmed Billa | `ahbilla` | Product Owner | Study sessions, notifications, PWA, UI components |
| Soufiane Idrissi | `sidrissi` | Project Manager | Connections, search, filters, team coordination |
| Soulaimane Limane | `slimane` | Technical Lead | Architecture, WebSockets, chat, quizzes, Public API, AI |
| Abdeljalil Sebbar | `abdsebba` | Developer | Docker, Nginx, profiles, settings, private uploads, activity logs |
| Brahim Benaali | `bbenaali` | Developer | Authentication, Google OAuth, Email 2FA, middleware, community feed |

### My Contributions — Abdeljalil Sebbar

My main responsibilities focused on infrastructure, user profile management, and secure media handling.

**1. Docker & Infrastructure**
- Designed and configured the Docker Compose environment.
- Integrated Next.js, MariaDB, Nginx, and phpMyAdmin.
- Configured Docker networking and service communication.
- Configured Nginx as an HTTPS reverse proxy.
- Integrated SSL certificates and WebSocket proxy support.

**2. User Profiles & Settings**
- Implemented user profile management.
- Developed account settings functionality.
- Implemented profile information updates.
- Integrated avatar and cover image management.

**3. Secure Private File Handling**
- Implemented private image upload and serving functionality.
- Created the `/api/private-images/` endpoint.
- Added server-side authentication and access validation.
- Implemented file deletion and media management.
- Added file type and size validation.

**4. Activity Dashboard**
- Implemented user activity logging.
- Integrated activity history into user profiles.
- Connected activity information with the database.

---

## 42 Project Modules

The project implements 19 modules from the `ft_transcendence` subject.

| Category | Major Modules | Minor Modules | Points |
|---|---:|---:|---:|
| Web | 4 | 8 | 16 |
| User Management & Organization | 2 | 3 | 7 |
| Artificial Intelligence | 1 | 1 | 3 |
| **Total** | **7** | **12** | **26** |

**Total: 26 points (7 Major + 12 Minor).**

The implemented modules cover:
- Full-stack framework.
- WebSocket communication.
- User interaction.
- Secured Public API.
- ORM integration.
- Notifications.
- Server-Side Rendering.
- Progressive Web App.
- Custom design system.
- Advanced search.
- File upload and management.
- Cross-browser support.
- User management and authentication.
- OAuth 2.0.
- Two-Factor Authentication.
- User activity analytics.
- Organization system.
- LLM integration.
- AI content moderation.

---

## Getting Started

The project uses Docker Compose to simplify installation and deployment.

### Prerequisites

Make sure you have the following installed:

- Docker Engine
- Docker Compose
- GNU Make
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

### 2. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

Configure the required environment variables.

These include:

| Variable Category | Description |
|---|---|
| Database | MariaDB connection and credentials |
| Authentication | Auth secret and authentication configuration |
| Google OAuth | Google client ID and client secret |
| Email | Brevo API and sender configuration |
| Rate Limiting | Upstash Redis credentials |
| AI Services | Groq and OpenAI API keys |
| Domain | Application domain configuration |

**Important:** Never commit your actual `.env` file, API keys, database passwords, or private SSL keys.

### 3. Build and Start the Application

```bash
make
```

This command builds the Docker images and starts the application services.

### 4. Access the Application

| Service | URL |
|---|---|
| Nataalmo | https://localhost:8443 |
| phpMyAdmin | http://localhost:8080 |

The local HTTPS environment uses a self-signed certificate. Your browser may display a certificate warning during development.

---

## Makefile Commands

| Command | Description |
|---|---|
| `make` | Build and start all services |
| `make up` | Build and start containers |
| `make down` | Stop containers |
| `make logs` | Display container logs |
| `make clean` | Stop containers and remove volumes |
| `make fclean` | Remove containers, volumes, networks, and unused images |
| `make re` | Rebuild the environment from scratch |

**Warning:** `make clean` and `make fclean` can remove persistent database volumes and cause data loss.

---

## Security

Security was considered throughout the application architecture.

- Password hashing using Bcrypt.
- Google OAuth 2.0 authentication.
- Email-based Two-Factor Authentication.
- Protected application routes.
- Authenticated WebSocket connections.
- HTTPS communication through Nginx.
- Private image access validation.
- Server-side input and file validation.
- API key authentication.
- Rate limiting for sensitive endpoints.
- Database relations and constraints.

---

## Resources

The following documentation and learning resources supported the development process.

### Frameworks & Development

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Backend & Database

- [Node.js Documentation](https://nodejs.org/docs/latest/api/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [MariaDB Documentation](https://mariadb.com/docs/)

### Authentication & Security

- [Auth.js Documentation](https://authjs.dev/)
- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [OWASP](https://owasp.org/)

### Infrastructure & Networking

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [MDN WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API)
- [TLS Documentation — Cloudflare](https://www.cloudflare.com/learning/ssl/what-is-ssl/)

### Artificial Intelligence

- [Groq Documentation](https://console.groq.com/docs)
- [OpenAI Moderation](https://platform.openai.com/docs/guides/moderation)

---

## AI Usage

AI assistants were used as supporting learning and debugging tools throughout the development process.

Their use included:

- Understanding unfamiliar technical concepts and technologies.
- Learning syntax, APIs, and framework functionality.
- Understanding error messages and debugging issues.
- Exploring possible solutions to development problems.
- Improving understanding of infrastructure and application architecture.

All proposed solutions were reviewed, tested, and evaluated by the team before being integrated into the project.

AI was used to support the learning process rather than replace the team's technical understanding and implementation work.

---

## Challenges & Solutions

During development, the team encountered several technical challenges.

| Challenge | Solution |
|---|---|
| WebSocket communication behind Nginx | Configured HTTP Upgrade and Connection headers and proxy settings. |
| Authentication of WebSocket connections | Implemented server-side session validation. |
| Concurrent study session reservations | Used Prisma transactions to maintain seat consistency. |
| Private media protection | Implemented authenticated private image routes and server-side validation. |
| Two-Factor Authentication security | Enforced verification on protected server-side routes. |
| AI response streaming | Used streaming responses to improve interaction. |
| API abuse prevention | Integrated rate limiting. |
| Docker build isolation | Separated container build artifacts from host-mounted files. |

---

## License

This project was developed as part of the 42 curriculum.

No open-source license has been selected yet. All rights remain with their respective authors until a license is explicitly added.

---

<p align="center">
  <strong>Nataalmo — Learn Together. Build Together.</strong>
  <br />
  Developed with dedication by the Nataalmo team.
</p>
