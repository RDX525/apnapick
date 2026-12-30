"use client";

import Image, { type ImageProps } from "next/image";
import { isUsableImageSrc } from "@/lib/media/photo-url";

/**
 * Supabase only resizes images on paid plans and answers 403 otherwise, so ask
 * for the original file and let Next.js do the resizing.
 */
function originalStorageSrc(src: string) {
  return src
    .replace("/storage/v1/render/image/public/", "/storage/v1/object/public/")
    .replace(/(\/storage\/v1\/object\/public\/[^?]*)\?.*$/, "$1");
}

/** Next.js refuses to optimise images served from this machine. */
function isLocalSrc(src: string) {
  return /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::|\/)/.test(src);
}

type BusinessImageProps = Omit<ImageProps, "loader">;

export function BusinessImage({
  alt,
  preload,
  priority,
  loading,
  fetchPriority,
  src,
  ...props
}: BusinessImageProps) {
  if (typeof src === "string" && !isUsableImageSrc(src)) return null;

  const eager = Boolean(preload || priority || loading === "eager");
  return (
    <Image
      {...props}
      src={typeof src === "string" ? originalStorageSrc(src) : src}
      unoptimized={typeof src === "string" && isLocalSrc(src)}
      alt={alt}
      loading={eager ? "eager" : (loading ?? "lazy")}
      fetchPriority={eager ? "high" : fetchPriority}
    />
  );
}
