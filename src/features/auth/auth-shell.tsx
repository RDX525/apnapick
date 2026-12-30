import type { ReactNode } from "react";
import Link from "next/link";
import { CoverPhoto } from "@/components/media/cover-photo";
import { MEDIA } from "@/config/visual-media";
import { OwnerJourneySteps } from "@/features/auth/owner-journey-steps";

export function AuthShell({
  eyebrow,
  title,
  description,
  journeyStep,
  variant = "owner",
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  journeyStep?: "account" | "list" | "dashboard";
  variant?: "owner" | "reviewer";
  children: ReactNode;
}) {
  const isReviewer = variant === "reviewer";

  return (
    <main className="grid w-full flex-1 lg:grid-cols-2">
      <section className="bg-night relative isolate hidden overflow-hidden text-white lg:block">
        <div className="absolute inset-0 -z-10">
          <CoverPhoto
            src={isReviewer ? MEDIA.pavBhaji : MEDIA.loginAtmosphere}
            alt=""
            sizes="50vw"
            quality={85}
            priority
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#061411]/95 via-[#061411]/35 to-[#061411]/65" />
        </div>
        <div className="flex h-full flex-col justify-between p-12 xl:p-16">
          <Link href="/" className="font-display text-3xl">
            Apna<span className="text-gold">Pick</span>
          </Link>
          <h2 className="font-display max-w-[15ch] text-6xl leading-none text-balance xl:text-7xl">
            {isReviewer
              ? "Share what it was really like."
              : "Be found for what you do best."}
          </h2>
        </div>
      </section>

      <section className="flex min-w-0 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="font-display text-ink mb-10 inline-flex text-2xl lg:hidden"
          >
            Apna<span className="ap-brand-pick">Pick</span>
          </Link>
          <p className="ap-kicker">{eyebrow}</p>
          <h1 className="font-display text-ink mt-2 text-4xl leading-tight sm:text-5xl">
            {title}
          </h1>
          <p className="text-muted-foreground mt-3 leading-relaxed">{description}</p>
          {!isReviewer && journeyStep ? (
            <OwnerJourneySteps current={journeyStep} />
          ) : null}
          {children}
        </div>
      </section>
    </main>
  );
}
