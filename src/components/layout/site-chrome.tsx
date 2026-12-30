"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, useSyncExternalStore, type MouseEvent } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeMenu } from "@/components/theme/theme-menu";
import { AreaSelect } from "@/features/geo/area-select";
import { useDiscoveryArea } from "@/lib/geo/use-discovery-area";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { navLinkIsActive, primaryNavForArea } from "@/config/site-nav";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

/** True while the page sits at the top, where the homepage photo shows behind. */
function useAtTop() {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY < 24,
    () => true,
  );
}

export function SiteHeader({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const overlay = useAtTop() && pathname === "/";
  const { area, setArea, locating, placeLabel } = useDiscoveryArea();
  const links = useMemo(() => primaryNavForArea(area), [area]);

  function handleNavigation() {
    setOpen(false);
  }

  function handleHomeClick(event: MouseEvent<HTMLAnchorElement>) {
    handleNavigation();

    if (
      pathname === "/" &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey
    ) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div
        className={cn(
          "ap-sticky-chrome sticky top-0 z-50 [padding-top:var(--ap-chrome-top)]",
          overlay && "ap-chrome-overlay",
        )}
      >
        <header
          className={cn(
            "mx-auto flex h-14 max-w-[84rem] items-center justify-between gap-3 px-4 sm:h-16 sm:px-6",
            className,
          )}
        >
          <Link
            href="/"
            scroll
            onClick={handleHomeClick}
            className="group focus-visible:ring-ring flex min-h-11 shrink-0 items-center rounded-sm outline-none focus-visible:ring-2"
          >
            <span className="font-display text-ink text-2xl">
              Apna<span className="ap-brand-pick">Pick</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {links.map((link) => {
              const active = navLinkIsActive(pathname, link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  scroll
                  onClick={handleNavigation}
                  aria-current={active ? "page" : undefined}
                  className={
                    active
                      ? "text-foreground inline-flex min-h-11 items-center px-3 text-sm font-medium underline decoration-2 underline-offset-8"
                      : "text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center px-3 text-sm transition-colors"
                  }
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden sm:block">
              <AreaSelect
                id="apnapick-header-location"
                value={area}
                onChange={setArea}
                locating={locating}
                placeLabel={placeLabel}
                variant="chip"
              />
            </div>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden min-h-11 sm:inline-flex"
            >
              <Link
                href={
                  pathname.startsWith("/business/onboarding")
                    ? "/login?next=/business/onboarding"
                    : "/login"
                }
                scroll
                onClick={handleNavigation}
              >
                Log in
              </Link>
            </Button>
            <div className="hidden lg:block">
              <ThemeMenu />
            </div>
            <Button asChild size="sm" className="hidden min-h-11 px-3 sm:inline-flex">
              <Link
                href="/business/onboarding"
                scroll
                onClick={handleNavigation}
                aria-current={
                  pathname.startsWith("/business/onboarding") ? "page" : undefined
                }
              >
                <span className="hidden min-[380px]:inline">List your business</span>
                <span className="min-[380px]:hidden">List</span>
              </Link>
            </Button>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="size-10 min-h-10 min-w-10 px-0 lg:hidden"
                aria-expanded={open}
              >
                {open ? (
                  <X className="size-4" aria-hidden />
                ) : (
                  <Menu className="size-4" aria-hidden />
                )}
                <span className="sr-only">Menu</span>
              </Button>
            </DialogTrigger>
          </div>
        </header>
      </div>
      <DialogContent className="top-[var(--ap-chrome-top)] max-h-[min(36rem,calc(100dvh-5rem))] translate-y-0 overflow-y-auto lg:hidden">
        <DialogHeader>
          <DialogTitle>Explore ApnaPick</DialogTitle>
          <DialogDescription>
            Discover local businesses or manage your listing.
          </DialogDescription>
        </DialogHeader>
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {links.map((link) => {
              const active = navLinkIsActive(pathname, link.href);
              return (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    scroll
                    className={
                      active
                        ? "bg-secondary text-foreground flex min-h-11 items-center rounded-xl px-3 text-sm"
                        : "text-foreground hover:bg-secondary flex min-h-11 items-center rounded-xl px-3 text-sm"
                    }
                    onClick={handleNavigation}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li className="px-3 py-2 sm:hidden">
              <p className="text-muted-foreground mb-2 text-xs font-medium">Location</p>
              <AreaSelect
                id="apnapick-menu-location"
                value={area}
                onChange={setArea}
                locating={locating}
                placeLabel={placeLabel}
                variant="chip"
                className="w-full min-w-0"
              />
            </li>
            <li>
              <Link
                href="/business/onboarding"
                scroll
                className="text-foreground hover:bg-secondary flex min-h-11 items-center rounded-xl px-3 text-sm sm:hidden"
                onClick={handleNavigation}
                aria-current={
                  pathname.startsWith("/business/onboarding") ? "page" : undefined
                }
              >
                List your business
              </Link>
            </li>
            <li>
              <Link
                href={
                  pathname.startsWith("/business/onboarding")
                    ? "/login?next=/business/onboarding"
                    : "/login"
                }
                scroll
                className="text-foreground hover:bg-secondary flex min-h-11 items-center rounded-xl px-3 text-sm sm:hidden"
                onClick={handleNavigation}
              >
                Log in
              </Link>
            </li>
            <li className="text-foreground flex min-h-11 items-center justify-between rounded-xl px-3 text-sm lg:hidden">
              <span>Color theme</span>
              <ThemeMenu onThemeChange={handleNavigation} />
            </li>
          </ul>
        </nav>
      </DialogContent>
    </Dialog>
  );
}
