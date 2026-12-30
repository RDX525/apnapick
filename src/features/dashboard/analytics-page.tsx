"use client";

import { EmptyState } from "@/components/states/empty-state";
import { hasActivity } from "@/services/dashboard/insights";
import { useDashboard } from "@/features/dashboard/dashboard-provider";
import { DashboardShell } from "@/features/dashboard/dashboard-shell";

export function AnalyticsPage() {
  const { workspace } = useDashboard();
  const m = workspace.metrics;
  const rows = [
    ["Profile views", m.profileViews],
    ["Search appearances", m.searchAppearances],
    ["Result clicks", m.clicks],
    ["Calls", m.calls],
    ["Website visits", m.websiteVisits],
    ["Directions", m.directions],
    ["Enquiries", m.enquiries],
    ["Saves", m.saves],
    ["Reviews", m.reviews],
  ] as const;

  const max = Math.max(...rows.map(([, v]) => v), 1);

  return (
    <DashboardShell
      activePath="/business/dashboard/analytics"
      title="Analytics"
      description={
        workspace.profile.name
          ? `${m.periodLabel} · ${workspace.profile.name}`
          : m.periodLabel
      }
    >
      {!hasActivity(m) ? (
        <EmptyState
          title="No activity yet"
          description="Views, calls, and enquiries will appear here once customers find your listing."
          actionLabel="Improve your profile"
          actionHref="/business/dashboard/profile"
        />
      ) : (
        <div className="border-border/70 bg-card rounded-2xl border p-6">
          <ul className="space-y-4">
            {rows.map(([label, value]) => (
              <li key={label}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{label}</span>
                  <span className="font-medium">{value.toLocaleString("en-IN")}</span>
                </div>
                <div className="bg-secondary h-2 overflow-hidden rounded-full">
                  <div
                    className="bg-sea h-full rounded-full"
                    style={{ width: `${Math.round((value / max) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardShell>
  );
}
