export const APPROVAL_ROUTE_ONE_STAGE = '1-stage';
export const APPROVAL_ROUTE_THREE_STAGE = '3-stage';

const THRESHOLD = 100_000;

/** Amount threshold: below 100k → 1-stage; at or above → 3-stage */
export function getApprovalRoute(amount: number): string {
  const n = Number(amount);
  if (n >= THRESHOLD) {
    return APPROVAL_ROUTE_THREE_STAGE;
  }
  return APPROVAL_ROUTE_ONE_STAGE;
}

export function isMultiStageApproval(amount: number): boolean {
  return Number(amount) >= THRESHOLD;
}
