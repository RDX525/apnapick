import Link from "next/link";
import { PRIMARY_NAV } from "@/config/site-nav";

export function SiteFooter() {
  return (
    <footer className="bg-night relative z-10 mt-auto text-white">
      <div className="mx-auto grid max-w-[84rem] grid-cols-2 gap-8 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-5">
        <div className="col-span-2">
          <p className="font-display text-4xl sm:text-5xl">
            Apna<span className="text-gold">Pick</span>
          </p>
          <p className="mt-3 max-w-sm leading-relaxed text-white/70">
            Find a place in Pune by what you want and what you want to spend.
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-white">Explore</p>
          <ul className="mt-2 text-sm text-white/70">
            {PRIMARY_NAV.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  scroll
                  className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-white">Business</p>
          <ul className="mt-3 text-sm text-white/70">
            <li>
              <Link
                href="/business/onboarding"
                className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
              >
                List your business
              </Link>
            </li>
            <li>
              <Link
                href="/business/dashboard"
                className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
              >
                Dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-white">Trust & support</p>
          <ul className="mt-3 text-sm text-white/70">
            <li>
              <Link
                href="/help"
                className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
              >
                Help center
              </Link>
            </li>
            <li>
              <Link
                href="/verification"
                className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
              >
                Verification
              </Link>
            </li>
            <li>
              <Link
                href="/ranking"
                className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
              >
                How ranking works
              </Link>
            </li>
            <li>
              <a
                href="mailto:support@apnapick.com"
                className="inline-flex min-h-11 items-center transition-colors hover:text-white sm:min-h-9"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/12 text-xs text-white/70">
        <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <span>© 2026 ApnaPick · Pune</span>
          <div className="flex flex-wrap gap-5">
            <Link
              href="/privacy"
              className="inline-flex min-h-11 items-center hover:text-white"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-11 items-center hover:text-white"
            >
              Terms
            </Link>
            <Link
              href="/accessibility"
              className="inline-flex min-h-11 items-center hover:text-white"
            >
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
