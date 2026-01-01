export function Footer() {
  return (
    <footer className="border-t border-black mt-16 md:mt-24">
      <div className="mx-auto max-w-7xl px-4 md:px-6 py-6 md:py-8">
        {/* Mobile: stack vertically, Desktop: horizontal */}
        <div className="flex flex-col md:flex-row items-center md:justify-between gap-2 md:gap-0 text-xs md:text-sm text-center md:text-left">
          <p className="text-black/60">GitPulse - GitHub Trends</p>
          <p className="text-black/60">
            Data refreshed weekly. Not affiliated with GitHub.
          </p>
        </div>
      </div>
    </footer>
  );
}
