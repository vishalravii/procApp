import { describe, expect, it } from 'vitest';
import {
  APPROVAL_ROUTE_ONE_STAGE,
  APPROVAL_ROUTE_THREE_STAGE,
  getApprovalRoute,
  isMultiStageApproval,
} from '../../src/domain/approval';

describe('getApprovalRoute', () => {
  it('returns 1-stage below 100000', () => {
    expect(getApprovalRoute(99_999)).toBe(APPROVAL_ROUTE_ONE_STAGE);
    expect(getApprovalRoute(1)).toBe(APPROVAL_ROUTE_ONE_STAGE);
  });

  it('returns 3-stage at and above 100000', () => {
    expect(getApprovalRoute(100_000)).toBe(APPROVAL_ROUTE_THREE_STAGE);
    expect(getApprovalRoute(150_000)).toBe(APPROVAL_ROUTE_THREE_STAGE);
  });
});

describe('isMultiStageApproval', () => {
  it('is false for amounts under threshold', () => {
    expect(isMultiStageApproval(99_999)).toBe(false);
  });

  it('is true for amounts at or above threshold', () => {
    expect(isMultiStageApproval(100_000)).toBe(true);
    expect(isMultiStageApproval(150_000)).toBe(true);
  });
});
