import Link from "next/link";

export function LegalFooter() {
  return (
    <footer className="mt-auto w-full shrink-0 border-t border-gray-200/70 bg-transparent text-[#6D6B77]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:gap-4 sm:px-6 sm:py-5 lg:px-8">
        <p className="text-center sm:text-left text-xs sm:text-sm font-medium text-[#444050] tracking-tight">
          © {new Date().getFullYear()} Nataalmo. All rights reserved.
        </p>
        <nav aria-label="Legal Navigation" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm">
          <Link
            href="/privacy"
            className="text-[#6D6B77] hover:text-primary font-medium transition-colors underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="text-[#6D6B77] hover:text-primary font-medium transition-colors underline-offset-4 hover:underline"
          >
            Terms of Service
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default LegalFooter;
