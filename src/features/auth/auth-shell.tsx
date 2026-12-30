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
      <section className="ap-brand-panel relative hidden overflow-hidden lg:block">
        <div className="relative z-10 flex h-1/2 flex-col justify-between p-12 xl:p-16">
          <Link href="/" className="font-display text-brand-on text-2xl">
            ApnaPick
          </Link>
          <h2 className="font-display max-w-[15ch] text-5xl leading-[1.04] text-balance xl:text-6xl">
            {isReviewer
              ? "Share what it was really like."
              : "Be found for what you do best."}
          </h2>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1/2">
          <CoverPhoto
            src={isReviewer ? MEDIA.pavBhaji : MEDIA.loginAtmosphere}
            alt=""
            sizes="50vw"
            quality={80}
            priority
          />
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
