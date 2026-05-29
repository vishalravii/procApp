import { getApprovalRoute } from '../domain/approval';

export { getApprovalRoute };

export const formatYen = (amount: number): string =>
  amount.toLocaleString('ja-JP');

export const formatYenCompact = (amount: number): string => {
  if (amount >= 1_000_000) return `¥${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `¥${Math.round(amount / 1_000)}k`;
  return `¥${amount.toLocaleString('ja-JP')}`;
};

export const getApprovalRouteDisplay = (amount: number) => {
  const { route, hint, multiStep } = getApprovalRoute(amount);
  return { route, hint, warn: multiStep };
};
