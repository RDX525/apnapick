const IMPORTED_ONE_LINER =
  /^(?:Local )?([\p{L}][\p{L} ,'&-]{1,28}?) in [\p{L} -]+(?:, [\p{L} -]+)?\.$/u;

/**
 * Imported listings carry a one-line description such as "Chinese in Baner."
 * or "Local restaurant in Baner, Pune.". That reads better as a label than as
 * a description, so split the two. Anything an owner wrote stays untouched.
 */
export function describeListing(
  description: string | null | undefined,
  categoryName: string | null | undefined,
): { kind: string | null; description: string | null } {
  const text = description?.trim() || null;
  const match = text?.match(IMPORTED_ONE_LINER);
  if (!match) return { kind: categoryName ?? null, description: text };
  const kind = match[1]!;
  return { kind: kind.charAt(0).toUpperCase() + kind.slice(1), description: null };
}
