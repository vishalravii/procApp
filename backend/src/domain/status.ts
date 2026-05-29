import { InvalidStateError } from './errors';

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export function assertCanApprove(current: RequestStatus): void {
  if (current !== 'pending') {
    throw new InvalidStateError();
  }
}

export function assertCanReject(current: RequestStatus): void {
  if (current !== 'pending') {
    throw new InvalidStateError();
  }
}

export function canApprove(current: RequestStatus): boolean {
  return current === 'pending';
}

export function canReject(current: RequestStatus): boolean {
  return current === 'pending';
}
