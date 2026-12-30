"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const noSubscription = () => () => {};

function todayInPune() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

/** Today is marked in the browser: the page itself is cached and may be older. */
export function OpeningHoursList({
  hours,
}: {
  hours: {
    dayOfWeek: number;
    opensAt: string | null;
    closesAt: string | null;
    isClosed: boolean;
  }[];
}) {
  const today = useSyncExternalStore(noSubscription, todayInPune, () => null);

  return (
    <ul className="mt-3 space-y-2">
      {[...hours]
        .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
        .map((h) => {
          const label = DAY_LABELS[h.dayOfWeek];
          const isToday = label === today;
          return (
            <li
              key={h.dayOfWeek}
              className={cn(
                "-mx-2 flex justify-between gap-3 rounded-lg px-2 py-1",
                isToday && "bg-secondary font-medium",
              )}
            >
              <span className={isToday ? "text-foreground" : "text-muted-foreground"}>
                {label}
                {isToday ? " · Today" : ""}
              </span>
              <span>
                {h.isClosed
                  ? "Closed"
                  : `${h.opensAt?.slice(0, 5) ?? "—"} – ${h.closesAt?.slice(0, 5) ?? "—"}`}
              </span>
            </li>
          );
        })}
    </ul>
  );
}
