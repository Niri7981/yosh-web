export const DAILY_LIMIT_CENTS = 100;
export const ACTION_LIMIT_CENTS = 20;
export const GRANT_TOTAL_CENTS = 40;

// Two illustrative quotes from the same market data API.
export const exampleRequests = {
  snapshot: { cents: 20 },
  analysis: { cents: 30 },
} as const;

export function evaluateRequest(cents: number) {
  return {
    allowed: Number.isInteger(cents) && cents >= 0 && cents <= ACTION_LIMIT_CENTS && cents <= GRANT_TOTAL_CENTS && cents <= DAILY_LIMIT_CENTS,
  };
}

export function amount(cents: number) {
  return (cents / 100).toFixed(2);
}

export function testUsdc(cents: number) {
  return `${amount(cents)} test USDC`;
}
