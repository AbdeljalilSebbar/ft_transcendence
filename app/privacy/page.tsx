import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { LegalPageLayout, LegalSection } from "@/components/ui/LegalPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | Nataalmo",
  description:
    "Learn how Nataalmo collects, uses, stores, and protects personal information across study sessions, quizzes, chat, and AI-assisted tools.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: (
      <>
        <p>
          Nataalmo is a collaborative peer-learning platform where users organize
          study sessions, share knowledge, create and take quizzes, chat in real
          time, and interact with peers.
        </p>
        <p>
          This Privacy Policy explains what information is collected through the
          Nataalmo web application, how it is used, and how it is protected.
        </p>
      </>
    ),
  },
  {
    id: "data-collected",
    title: "2. Information We Collect",
    content: (
      <>
        <p>Depending on the features you use, Nataalmo may process:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong className="text-gray-900">Account &amp; Authentication Data:</strong>{" "}
            Your name, username, email address, hashed password, Google OAuth
            identifier (when signing in with Google), and Email OTP verification
            records for two-factor authentication (2FA).
          </li>
          <li>
            <strong className="text-gray-900">Profile &amp; Skills:</strong>{" "}
            Optional profile details such as avatar, cover image, biography,
            institution or role, location, language, and declared skills.
          </li>
          <li>
            <strong className="text-gray-900">Study Sessions &amp; Uploads:</strong>{" "}
            Session details, participation bookings, private session invites,
            attached study documents (PDF, DOC, DOCX), and 1–5 star session
            reviews.
          </li>
          <li>
            <strong className="text-gray-900">Quizzes &amp; Developer API Keys:</strong>{" "}
            Quizzes you create, submitted quiz answers and scores, and API key
            metadata generated on the API Keys page for the{" "}
            <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-xs text-gray-800">
              /api/publicQuiz
            </code>{" "}
            endpoints.
          </li>
          <li>
            <strong className="text-gray-900">Chat, Connections &amp; Community Feed:</strong>{" "}
            Friend requests and connection statuses, 1-on-1 WebSocket messages,
            notifications, activity logs, and community posts, likes, and comments.
          </li>
          <li>
            <strong className="text-gray-900">Technical &amp; Security Data:</strong>{" "}
            Session cookies/JWT tokens, online presence timestamps, and IP
            address checks used for API rate limiting.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "3. How We Use Your Information",
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Authenticate accounts, verify Email 2FA challenges, and enforce
          route-level access controls.
        </li>
        <li>
          Display user profiles, manage friend connections, and deliver
          real-time 1-on-1 messaging and notifications.
        </li>
        <li>
          Coordinate online or in-person study sessions, manage seat capacity,
          and share attached study materials with authorized participants.
        </li>
        <li>
          Grade quiz attempts, store quiz history, and validate authenticated
          Public API requests.
        </li>
        <li>
          Protect platform integrity through rate limiting, activity logging,
          and automated chat moderation.
        </li>
      </ul>
    ),
  },
  {
    id: "data-sharing",
    title: "4. Third-Party Services",
    content: (
      <>
        <p>
          Nataalmo uses external service providers strictly to power platform
          functionality, including Google OAuth sign-in, transactional email
          delivery for OTP verification, Redis-based rate limiting, and AI
          processing services.
        </p>
        <p>
          We do not sell your personal information. Data may be disclosed only
          where required by applicable law or to protect the security and
          integrity of Nataalmo and its users.
        </p>
      </>
    ),
  },
  {
    id: "ai-processing",
    title: "5. AI-Assisted Features",
    content: (
      <>
        <p>
          Nataalmo includes AI-assisted tools for quiz summarization, quiz
          grammar/text correction, and real-time chat content moderation.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Only the text submitted to those specific features (such as quiz
            questions or chat messages checked for moderation) is processed by
            external AI providers.
          </li>
          <li>
            Your password hash, private session documents, and account credentials
            are never sent to AI providers.
          </li>
          <li>
            AI-generated summaries and corrections are assistive only and may
            contain inaccuracies, so please review them before relying on them.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "visibility",
    title: "6. Profile Visibility & Private Content",
    content: (
      <>
        <p>
          Information on your profile (such as your name, avatar, bio, skills,
          and online status), public study sessions, and community posts/comments
          are visible to signed-in users of the platform.
        </p>
        <p>
          Direct chat messages, private study sessions, and private uploads are
          intended only for authorized participants. Please avoid posting
          sensitive personal information in public profiles, posts, or comments.
        </p>
      </>
    ),
  },
  {
    id: "data-security",
    title: "7. Data Security & Retention",
    content: (
      <>
        <p>
          Passwords and OTP verification codes are stored as cryptographic
          hashes, HTTPS encryption is used via the reverse proxy, and API keys
          can be revoked at any time from your API Keys dashboard.
        </p>
        <p>
          Information is retained for as long as needed to operate your account,
          provide platform features, maintain security logs, and satisfy
          applicable obligations.
        </p>
      </>
    ),
  },
  {
    id: "user-rights",
    title: "8. Your Rights & Controls",
    content: (
      <>
        <p>
          You can update your profile details, skills, avatar, cover image, and
          2FA preferences anytime from the{" "}
          <strong className="text-gray-900">Settings</strong> page, and manage
          or revoke developer API keys from the{" "}
          <strong className="text-gray-900">Api Key</strong> page.
        </p>
        <p>
          For account deletion or data access inquiries, please contact the
          platform administrators.
        </p>
      </>
    ),
  },
  {
    id: "policy-changes",
    title: "9. Changes to This Policy",
    content: (
      <p>
        We may update this Privacy Policy as platform features or security
        requirements evolve. Any updates will be published on this page with an
        updated &ldquo;Last Updated&rdquo; date.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      activePage="privacy"
      badgeLabel="Privacy & Data Protection"
      badgeIcon={<ShieldCheck className="w-3.5 h-3.5" />}
      title="Privacy Policy"
      lastUpdatedIso="2026-12-01"
      lastUpdatedLabel="December 1, 2026"
      intro={[
        "Nataalmo respects your privacy. This policy explains what personal data we collect, how it is used across study sessions, quizzes, chat, and AI tools, and how you can manage your information.",
      ]}
      sections={SECTIONS}
    />
  );
}