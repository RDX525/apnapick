import { after } from "next/server";

/** Run bookkeeping once the visitor has their page; outside a request, run it now. */
export async function afterResponse(task: () => Promise<void>): Promise<void> {
  try {
    after(task);
  } catch {
    await task();
  }
}
