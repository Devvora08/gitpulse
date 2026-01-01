import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-black">
      <nav className="mx-auto max-w-7xl px-4 md:px-6 py-4">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-lg md:text-xl font-semibold tracking-tight"
          >
            GitPulse
          </Link>
          {/* Mobile: smaller gap & font, Desktop: larger */}
          <div className="flex items-center gap-3 sm:gap-5 md:gap-8">
            <Link
              href="/languages"
              className="text-xs sm:text-sm hover:underline underline-offset-4"
            >
              Languages
            </Link>
            <Link
              href="/stacks"
              className="text-xs sm:text-sm hover:underline underline-offset-4"
            >
              Stacks
            </Link>
            <Link
              href="/insights"
              className="text-xs sm:text-sm hover:underline underline-offset-4"
            >
              Insights
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
