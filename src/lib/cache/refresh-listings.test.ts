import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag }));

describe("refreshListingsAfter", () => {
  beforeEach(() => revalidateTag.mockClear());

  it("drops cached listings after a successful change", async () => {
    const { refreshListingsAfter } = await import("./refresh-listings");
    const handler = refreshListingsAfter(async (name: string) => Response.json({ name }));
    const response = await handler("Asia Kitchen");
    expect(await response.json()).toEqual({ name: "Asia Kitchen" });
    expect(revalidateTag).toHaveBeenCalledWith("published-businesses", { expire: 0 });
    expect(revalidateTag).toHaveBeenCalledWith("search-candidates", { expire: 0 });
  });

  it("keeps the cache when the change was refused", async () => {
    const { refreshListingsAfter } = await import("./refresh-listings");
    await refreshListingsAfter(async () => new Response(null, { status: 403 }))();
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
