import type { ReactNode } from "react";
import { CoverPhoto } from "@/components/media/cover-photo";

/** Page title set on a wide photograph. */
export function PhotoBanner({
  src,
  title,
  children,
}: {
  src: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <header className="bg-night relative isolate mt-5 flex min-h-80 flex-col justify-end overflow-hidden rounded-3xl p-6 text-white sm:min-h-[26rem] sm:p-10 lg:p-14">
      <div className="absolute inset-0 -z-10">
        <CoverPhoto
          src={src}
          sizes="(max-width: 1343px) 100vw, 1344px"
          quality={82}
          priority
        />
        <div className="absolute inset-0 bg-linear-to-tr from-[#061411]/95 via-[#061411]/60 to-[#061411]/10" />
      </div>
      <h1 className="font-display max-w-[16ch] text-[2.75rem] leading-none text-balance sm:text-7xl">
        {title}
      </h1>
      {children}
    </header>
  );
}
