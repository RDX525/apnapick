import "server-only";

import { revalidateTag } from "next/cache";

/**
 * Public pages are cached. After an owner, reviewer, or admin changes a listing,
 * drop the cached copies so the next visitor sees the change at once.
 */
export function refreshListingsAfter<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
) {
  return async (...args: Args): Promise<Response> => {
    const response = await handler(...args);
    if (response.ok) {
      revalidateTag("published-businesses", { expire: 0 });
      revalidateTag("search-candidates", { expire: 0 });
    }
    return response;
  };
}
