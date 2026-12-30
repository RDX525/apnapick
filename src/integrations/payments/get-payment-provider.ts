import "server-only";

import {
  RazorpayPaymentProvider,
  hasRazorpayConfig,
} from "@/integrations/payments/razorpay-provider";
import { StubPaymentProvider } from "@/integrations/payments/stub-provider";
import type { PaymentProvider } from "@/integrations/payments/types";
import { AppError } from "@/lib/errors/app-error";

let cached: PaymentProvider | null = null;

export { hasRazorpayConfig };

/**
 * Prefer Razorpay when configured.
 * The stub accepts unsigned webhooks, so production must never fall back to it,
 * even while paid checkout is switched off.
 */
export function createPaymentProvider(): PaymentProvider {
  if (hasRazorpayConfig()) return new RazorpayPaymentProvider();
  if (process.env.NODE_ENV === "production") {
    throw new AppError({
      message: "Razorpay is not configured",
      code: "BILLING_NOT_CONFIGURED",
      status: 503,
      expose: true,
    });
  }
  return new StubPaymentProvider();
}

export function getPaymentProvider(): PaymentProvider {
  if (!cached) cached = createPaymentProvider();
  return cached;
}

/** Test helper */
export function resetPaymentProviderCache(): void {
  cached = null;
}
