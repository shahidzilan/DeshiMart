// Payment providers. Only Cash on Delivery is live.
// To add SSLCommerz or bKash: implement PaymentProvider (create a session after the
// order is placed and return its redirect URL), add the method to the DB enum
// public.payment_method, and register it below.

export type PaymentMethod = "cod";

export type PaymentProvider = {
  method: PaymentMethod;
  label: string;
  description: string;
  /** Called after the order row exists. Return a URL to send the customer to a payment page. */
  afterOrderPlaced(orderId: string): Promise<{ redirectTo?: string }>;
};

const cod: PaymentProvider = {
  method: "cod",
  label: "Cash on delivery",
  description: "Pay the delivery person in cash when your order arrives.",
  async afterOrderPlaced() {
    return {};
  },
};

const providers: Record<PaymentMethod, PaymentProvider> = { cod };

export const AVAILABLE_PAYMENT_METHODS = Object.values(providers).map(({ method, label, description }) => ({
  method,
  label,
  description,
}));

export function getPaymentProvider(method: string): PaymentProvider {
  return providers[method as PaymentMethod] ?? cod;
}
