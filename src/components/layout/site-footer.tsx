import Link from "next/link";
import { PRIMARY_NAV } from "@/config/site-nav";

export function SiteFooter() {
  return (
    <footer className="border-border/70 bg-background relative z-10 mt-auto border-t">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-5">
        <div className="col-span-2">
          <p className="font-display text-ink text-2xl">
            Apna<span className="ap-brand-pick">Pick</span>
          </p>
          <p className="text-muted-foreground mt-3 max-w-sm text-sm leading-relaxed">
            Find a place in Pune by what you want and what you want to spend.
          </p>
        </div>
        <div>
          <p className="text-foreground text-sm font-medium">Explore</p>
          <ul className="text-muted-foreground mt-2 text-sm">
            {PRIMARY_NAV.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  scroll
                  className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-foreground text-sm font-medium">Business</p>
          <ul className="text-muted-foreground mt-3 text-sm">
            <li>
              <Link
                href="/business/onboarding"
                className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
              >
                List your business
              </Link>
            </li>
            <li>
              <Link
                href="/business/dashboard"
                className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
              >
                Dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-foreground text-sm font-medium">Trust & support</p>
          <ul className="text-muted-foreground mt-3 text-sm">
            <li>
              <Link
                href="/help"
                className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
              >
                Help center
              </Link>
            </li>
            <li>
              <Link
                href="/verification"
                className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
              >
                Verification
              </Link>
            </li>
            <li>
              <Link
                href="/ranking"
                className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
              >
                How ranking works
              </Link>
            </li>
            <li>
              <a
                href="mailto:support@apnapick.com"
                className="hover:text-foreground inline-flex min-h-11 items-center transition-colors sm:min-h-9"
              >
                Contact
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-border/60 text-muted-foreground border-t text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <span>© 2026 ApnaPick · Pune</span>
          <div className="flex flex-wrap gap-5">
            <Link
              href="/privacy"
              className="hover:text-foreground inline-flex min-h-11 items-center"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="hover:text-foreground inline-flex min-h-11 items-center"
            >
              Terms
            </Link>
            <Link
              href="/accessibility"
              className="hover:text-foreground inline-flex min-h-11 items-center"
            >
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
