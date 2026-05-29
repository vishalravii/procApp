import { Request, Status } from '../types/index';

/** 金額に応じた承認ルート（業務ルール） */
export const getApprovalRoute = (amount: number) => {
  if (amount >= 100_000) {
    return {
      route: '直属マネージャー → 部長 → 役員',
      hint: '¥100,000以上: 3段階承認が必要です',
      multiStep: true,
    };
  }
  return {
    route: '直属マネージャー → 経理部長',
    hint: '¥100,000未満: 1段階承認',
    multiStep: false,
  };
};

export const canTransitionStatus = (
  current: Status,
  next: Status,
  isAdmin: boolean
): boolean => {
  if (!isAdmin) return false;
  if (current !== 'pending') return false;
  return next === 'approved' || next === 'rejected';
};

export const applyStatusChange = (
  request: Request,
  status: 'approved' | 'rejected',
  reviewNote?: string
): Request => ({
  ...request,
  status,
  updatedAt: new Date().toISOString(),
  reviewNote: reviewNote ?? request.reviewNote,
});
