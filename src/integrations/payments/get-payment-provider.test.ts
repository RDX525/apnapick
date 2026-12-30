import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createPaymentProvider } from "@/integrations/payments/get-payment-provider";

vi.mock("server-only", () => ({}));

describe("createPaymentProvider without Razorpay keys", () => {
  beforeEach(() => {
    vi.stubEnv("RAZORPAY_KEY_ID", "");
    vi.stubEnv("RAZORPAY_KEY_SECRET", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("refuses the stub provider in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(() => createPaymentProvider()).toThrow("Razorpay is not configured");
  });

  it("keeps the stub for local development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(createPaymentProvider().id).toBe("stub");
  });
});
