import { describe, expect, it } from 'vitest';
import { InvalidStateError } from '../../src/domain/errors';
import {
  assertCanApprove,
  assertCanReject,
  canApprove,
  canReject,
} from '../../src/domain/status';

describe('request status transitions', () => {
  it('allows approve and reject only from pending', () => {
    expect(canApprove('pending')).toBe(true);
    expect(canReject('pending')).toBe(true);
    expect(canApprove('approved')).toBe(false);
    expect(canReject('rejected')).toBe(false);
  });

  it('throws InvalidStateError when approving non-pending', () => {
    expect(() => assertCanApprove('approved')).toThrow(InvalidStateError);
    expect(() => assertCanApprove('rejected')).toThrow(InvalidStateError);
  });

  it('throws InvalidStateError when rejecting non-pending', () => {
    expect(() => assertCanReject('approved')).toThrow(InvalidStateError);
    expect(() => assertCanReject('rejected')).toThrow(InvalidStateError);
  });
});
