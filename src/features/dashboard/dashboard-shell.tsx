"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  BarChart3,
  Clock,
  ImageIcon,
  Inbox,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  Star,
  Store,
  Tag,
  UtensilsCrossed,
  Users,
  Wrench,
  CreditCard,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/operations/status-badge";
import { cn } from "@/lib/utils";
import { useDashboard } from "@/features/dashboard/dashboard-provider";
import {
  hasPersistedListing,
  shouldAdvanceAfterSave,
} from "@/features/dashboard/section-nav";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
};

const DASHBOARD_NAV_GROUPS: { label: string | null; items: NavItem[] }[] = [
  {
    label: null,
    items: [{ href: "/business/dashboard", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Listing",
    items: [
      { href: "/business/dashboard/profile", label: "Profile", icon: Store },
      { href: "/business/dashboard/photos", label: "Photos", icon: ImageIcon },
      { href: "/business/dashboard/hours", label: "Hours", icon: Clock },
    ],
  },
  {
    label: "What you offer",
    items: [
      { href: "/business/dashboard/products", label: "Products", icon: ShoppingBag },
      { href: "/business/dashboard/services", label: "Services", icon: Wrench },
      { href: "/business/dashboard/menu", label: "Menu", icon: UtensilsCrossed },
      { href: "/business/dashboard/offers", label: "Offers", icon: Tag },
    ],
  },
  {
    label: "Customers",
    items: [
      { href: "/business/dashboard/reviews", label: "Reviews", icon: Star },
      { href: "/business/dashboard/leads", label: "Leads", icon: Inbox },
      { href: "/business/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/business/dashboard/team", label: "Team", icon: Users },
      {
        href: "/business/dashboard/subscription",
        label: "Subscription",
        icon: CreditCard,
      },
      { href: "/business/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const DASHBOARD_NAV: NavItem[] = DASHBOARD_NAV_GROUPS.flatMap(
  (group) => group.items,
);

/** Pages with nothing to save. The save bar appears only for unsaved edits. */
const READ_ONLY_PAGES = new Set(["/business/dashboard", "/business/dashboard/analytics"]);

function DashboardNavLinks({
  activePath,
  onNavigate,
}: {
  activePath: string;
  onNavigate?: () => void;
}) {
  return DASHBOARD_NAV_GROUPS.map((group) => (
    <div key={group.label ?? "overview"} className="pb-2">
      {group.label ? (
        <p className="text-muted-foreground px-3 pt-2 pb-1 text-xs font-medium">
          {group.label}
        </p>
      ) : null}
      <ul className="space-y-0.5">
        {group.items.map(({ href, label, icon: Icon }) => {
          const active = activePath === href;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm transition lg:min-h-10",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
                onClick={onNavigate}
              >
                <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

export function DashboardShell({
  children,
  activePath,
  title,
  description,
}: {
  children: ReactNode;
  activePath: string;
  title: string;
  description?: string;
}) {
  const {
    workspace,
    hydrated,
    dirty,
    saveStatus,
    saveError,
    saveQueuedForReview,
    saveNow,
    retrySave,
  } = useDashboard();
  const router = useRouter();
  const [sectionBusy, setSectionBusy] = useState<"save" | "next" | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const activeItem =
    DASHBOARD_NAV.find((item) => item.href === activePath) ?? DASHBOARD_NAV[0]!;
  const ActiveIcon = activeItem.icon;
  const activeIndex = DASHBOARD_NAV.findIndex((item) => item.href === activePath);
  const nextItem = activeIndex >= 0 ? DASHBOARD_NAV[activeIndex + 1] : DASHBOARD_NAV[1];
  const showSave = activePath !== "/business/dashboard/subscription";
  const showBar = dirty || saveError != null || !READ_ONLY_PAGES.has(activePath);
  const hasListing = hasPersistedListing(workspace.profile.businessId);

  async function onSave() {
    if (!dirty && saveStatus !== "error" && saveStatus !== "offline") return;
    setSectionBusy("save");
    try {
      await saveNow();
    } finally {
      setSectionBusy(null);
    }
  }

  async function onNext() {
    if (!nextItem) return;
    setSectionBusy("next");
    try {
      let saveSucceeded = true;
      if (dirty) {
        saveSucceeded = await saveNow();
      }
      if (
        !shouldAdvanceAfterSave({
          dirty,
          saveSucceeded,
          hasListing,
        })
      ) {
        return;
      }
      router.push(nextItem.href);
    } finally {
      setSectionBusy(null);
    }
  }

  return (
    <div className="relative flex-1 overflow-x-clip">
      <div
        className="ap-section-glow pointer-events-none absolute inset-x-0 top-0 h-64"
        aria-hidden
      />
      <main className="relative mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[240px_1fr] lg:py-10">
        <div className="ap-glass overflow-hidden rounded-2xl lg:hidden">
          <div className="flex min-h-16 items-center gap-3 px-4">
            <div className="bg-primary text-primary-foreground grid size-10 place-items-center rounded-xl">
              <ActiveIcon className="size-4" aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="text-muted-foreground truncate text-xs">
                {workspace.profile.name || "Your business"}
              </p>
              <p className="text-foreground font-semibold">{activeItem.label}</p>
            </div>
            <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="border-border bg-card text-foreground ml-auto grid size-11 place-items-center rounded-xl border"
                  aria-label="Open business dashboard navigation"
                >
                  <Menu className="size-5" aria-hidden />
                </button>
              </DialogTrigger>
              <DialogContent className="top-0 right-0 bottom-0 left-auto flex h-dvh w-[min(22rem,90vw)] max-w-none translate-x-0 translate-y-0 flex-col rounded-none p-0">
                <DialogHeader className="border-border border-b p-5 pr-14">
                  <DialogTitle className="font-display truncate text-xl">
                    {workspace.profile.name || "Your business"}
                  </DialogTitle>
                  <DialogDescription>Business dashboard navigation</DialogDescription>
                </DialogHeader>
                <nav
                  className="flex-1 overflow-y-auto p-4"
                  aria-label="Business dashboard mobile"
                >
                  <DashboardNavLinks
                    activePath={activePath}
                    onNavigate={() => setMobileNavOpen(false)}
                  />
                </nav>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <aside className="hidden h-fit lg:sticky lg:top-[var(--ap-header-offset)] lg:block">
          <div className="ap-glass overflow-hidden rounded-2xl">
            <div className="ap-brand-panel border-brand-on/10 border-b px-4 py-5">
              <p className="text-brand-on/70 text-xs tracking-[0.18em] uppercase">
                Business
              </p>
              <p className="font-display mt-1 truncate text-xl">
                {workspace.profile.name || "Your business"}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <StatusBadge
                  status={workspace.profile.verificationStatus}
                  className="border-brand-on/20 bg-brand-on/15 text-brand-on hover:bg-brand-on/15"
                />
                <span className="text-brand-on/80 text-xs">
                  {workspace.profile.completeness}% complete
                </span>
              </div>
              <Progress
                value={workspace.profile.completeness}
                aria-label="Business profile completeness"
                className="bg-brand-on/20 mt-3 h-1.5"
              />
            </div>
            <nav
              className="max-h-[70vh] overflow-y-auto p-2"
              aria-label="Business dashboard"
            >
              <DashboardNavLinks activePath={activePath} />
            </nav>
            <div className="border-border/60 border-t p-3">
              <Link
                href="/business/onboarding"
                className="text-sea hover:bg-secondary block rounded-xl px-3 py-2 text-sm"
              >
                Continue setup
              </Link>
              {workspace.profile.slug ? (
                <Link
                  href={`/b/${workspace.profile.slug}`}
                  className="text-muted-foreground hover:bg-secondary hover:text-foreground mt-1 block rounded-xl px-3 py-2 text-sm"
                >
                  View public profile
                </Link>
              ) : null}
            </div>
          </div>
        </aside>

        <section className="min-w-0 space-y-6">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-ink text-3xl sm:text-4xl">{title}</h1>
              {description ? (
                <p className="text-muted-foreground mt-1 text-sm">{description}</p>
              ) : null}
            </div>
            <div className="text-right" aria-live="polite">
              <p
                className={cn(
                  "text-xs",
                  saveStatus === "error" ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {!hydrated || saveStatus === "loading"
                  ? "Loading…"
                  : saveStatus === "idle"
                    ? dirty
                      ? "Unsaved changes"
                      : "Ready"
                    : saveStatus === "saving"
                      ? "Saving…"
                      : saveStatus === "saved"
                        ? saveQueuedForReview
                          ? "Saved · sent for admin review"
                          : "All changes saved"
                        : saveStatus === "offline"
                          ? "Offline · saved on this device"
                          : "Couldn’t save"}
              </p>
              {(saveStatus === "error" || saveStatus === "offline") && saveError ? (
                <div className="mt-1 flex items-center justify-end gap-2">
                  <span className="text-muted-foreground max-w-xs text-xs">
                    {saveError}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-xs"
                    onClick={retrySave}
                  >
                    Retry
                  </Button>
                </div>
              ) : null}
            </div>
          </header>
          {!hydrated ? (
            <div className="space-y-4">
              <Skeleton className="h-28 w-full rounded-2xl" />
              <Skeleton className="h-48 w-full rounded-2xl" />
            </div>
          ) : (
            <>
              {children}
              {showBar ? (
                <div className="border-border/70 bg-card flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-muted-foreground text-sm">
                      {showSave
                        ? "Save this section when you’re ready, then continue."
                        : "Continue to the next section."}
                    </p>
                    {saveError ? (
                      <p role="alert" className="text-destructive mt-1 text-sm">
                        {saveError}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {showSave ? (
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-11"
                        disabled={sectionBusy !== null || saveStatus === "saving"}
                        onClick={() => void onSave()}
                      >
                        {sectionBusy === "save" || saveStatus === "saving"
                          ? "Saving…"
                          : dirty
                            ? "Save"
                            : "Saved"}
                      </Button>
                    ) : null}
                    {nextItem ? (
                      <Button
                        type="button"
                        className="min-h-11"
                        disabled={sectionBusy !== null || saveStatus === "saving"}
                        onClick={() => void onNext()}
                      >
                        {sectionBusy === "next"
                          ? dirty
                            ? "Saving…"
                            : "Opening…"
                          : `Next: ${nextItem.label}`}
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
