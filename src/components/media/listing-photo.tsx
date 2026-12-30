import { BusinessImage } from "@/components/media/business-image";
import { CoverPhoto } from "@/components/media/cover-photo";
import { listingCover } from "@/config/visual-media";
import { isUsableImageSrc } from "@/lib/media/photo-url";

/** The owner's photo when there is one, otherwise a stand-in for the type of place. */
export function ListingPhoto({
  position,
  kind,
  categorySlug,
  photoUrl,
  sizes,
  priority = false,
  className,
}: {
  /** Position in the list, so neighbours don’t repeat a stand-in photo. */
  position?: number;
  kind?: string | null;
  categorySlug?: string | null;
  photoUrl?: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (photoUrl && isUsableImageSrc(photoUrl)) {
    return (
      <BusinessImage
        src={photoUrl}
        alt=""
        fill
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        className={`object-cover ${className ?? ""}`}
      />
    );
  }
  return (
    <CoverPhoto
      src={listingCover(kind, categorySlug, position)}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
