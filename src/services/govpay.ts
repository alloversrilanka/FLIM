// MOCK: GovPay national payment gateway. A real integration would redirect to (or embed)
// GovPay's hosted payment page / SDK and receive a signed webhook callback on completion.

export const MOCK_WALLET_BALANCE = 45000;

export function generateReceiptNo(): string {
  const y = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `GP-${y}-${rand}`;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export interface GovPayResult {
  receiptNo: string;
  paidAt: string;
  amount: number;
}

/** Simulates the full GovPay round trip: biometric confirm + processing latency. */
export async function processPayment(amount: number): Promise<GovPayResult> {
  await delay(1400);
  return { receiptNo: generateReceiptNo(), paidAt: new Date().toISOString(), amount };
}
