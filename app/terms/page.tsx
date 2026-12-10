import type { Metadata } from "next";
import { Scale } from "lucide-react";
import { LegalPageLayout, LegalSection } from "@/components/ui/LegalPageLayout";

export const metadata: Metadata = {
  title: "Terms of Service | Nataalmo",
  description:
    "Review the rules and guidelines governing your use of Nataalmo, including accounts, study sessions, quizzes, chat, Public API keys, and AI tools.",
};

const SECTIONS: LegalSection[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of Terms",
    content: (
      <>
        <p>
          Nataalmo is a collaborative peer-learning platform developed as a
          software engineering project. These Terms of Service govern your
          access to and use of the platform and all associated features.
        </p>
        <p>
          By registering an account or using Nataalmo, you agree to be bound by
          these Terms. If you do not agree, please do not use the platform.
        </p>
      </>
    ),
  },
  {
    id: "platform",
    title: "2. Platform Purpose & Services",
    content: (
      <p>
        Nataalmo provides peer-learning tools including study session
        coordination, friend connections, real-time 1-on-1 chat, community
        posts, interactive quizzes, AI study assistance, and a developer Public
        API. The platform is intended strictly for educational and collaborative
        use and does not guarantee specific academic outcomes.
      </p>
    ),
  },
  {
    id: "accounts",
    title: "3. Accounts & Security",
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Provide accurate registration information and keep your profile
          details reasonably up to date.
        </li>
        <li>
          Keep your password, 2FA OTP codes, session cookies, and developer API
          keys confidential. You are responsible for actions taken under your
          account or API keys.
        </li>
        <li>
          Do not impersonate other users, create deceptive accounts, or attempt
          to bypass authentication or 2FA verification checks.
        </li>
      </ul>
    ),
  },
  {
    id: "user-content",
    title: "4. Study Sessions, Uploads & Community Content",
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          You retain responsibility for study materials, session descriptions,
          reviews, community posts, comments, and chat messages you publish or
          upload.
        </li>
        <li>
          Only upload documents (such as PDF, DOC, or DOCX files) and images that
          you have the right to share.
        </li>
        <li>
          Session reviews (1–5 stars) and community interactions should reflect
          genuine, respectful peer collaboration.
        </li>
      </ul>
    ),
  },
  {
    id: "quizzes",
    title: "5. Quizzes & Public API Usage",
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          Quiz results are meant for self-assessment and peer practice, not as
          official certifications or professional credentials.
        </li>
        <li>
          When using the Public API (
          <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-xs text-gray-800">
            /api/publicQuiz
          </code>
          ), you must authenticate with your own valid{" "}
          <code className="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-xs text-gray-800">
            api-key
          </code>{" "}
          header and respect platform rate limits (currently 3 requests per hour
          per IP).
        </li>
        <li>
          Do not attempt to manipulate quiz scores, exploit validation logic,
          or bypass Public API rate limits.
        </li>
      </ul>
    ),
  },
  {
    id: "conduct",
    title: "6. Acceptable Use & System Integrity",
    content: (
      <>
        <p>
          You agree to use Nataalmo respectfully and safely. The following
          activities are strictly prohibited:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Harassment, hate speech, threats, spam, or abusive behavior in chat
            rooms, posts, comments, or session reviews.
          </li>
          <li>
            Attempting unauthorized access to other users&apos; accounts,
            private sessions, or private files.
          </li>
          <li>
            Performing SQL injection, WebSocket flooding/impersonation, API
            abuse, or prompt-injection attacks against AI endpoints.
          </li>
          <li>
            Uploading malicious files or distributing software intended to
            disrupt the platform or other users.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "ai-services",
    title: "7. AI-Assisted Features",
    content: (
      <p>
        Nataalmo provides AI-assisted quiz summaries, grammar correction, and
        automated chat moderation. AI outputs are provided as educational aids
        only, may contain inaccuracies or omissions, and should be reviewed
        independently before being relied upon.
      </p>
    ),
  },
  {
    id: "availability",
    title: "8. Availability & Disclaimer",
    content: (
      <p>
        Nataalmo is provided on an &ldquo;as is&rdquo; and &ldquo;as
        available&rdquo; basis without commercial warranties of any kind.
        Uninterrupted uptime, error-free execution, or permanent retention of
        test project data is not guaranteed.
      </p>
    ),
  },
  {
    id: "termination",
    title: "9. Suspension & Termination",
    content: (
      <p>
        We reserve the right to revoke API keys or suspend and terminate
        accounts that violate these Terms or threaten platform security. You may
        revoke your own API keys at any time from the{" "}
        <strong className="text-gray-900">Api Key</strong> page or contact
        platform administrators regarding account closure.
      </p>
    ),
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      activePage="terms"
      badgeLabel="Platform Guidelines"
      badgeIcon={<Scale className="w-3.5 h-3.5" />}
      title="Terms of Service"
      lastUpdatedIso="2026-12-01"
      lastUpdatedLabel="December 1, 2026"
      intro={[
        "Welcome to Nataalmo. Please read these Terms of Service carefully before using our peer study sessions, quizzes, real-time chat, community feed, or Public API.",
      ]}
      sections={SECTIONS}
    />
  );
}