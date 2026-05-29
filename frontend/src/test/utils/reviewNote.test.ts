import { describe, expect, it } from 'vitest';
import { normalizeApproveNote, validateRejectNote } from '../../utils/reviewNote';

describe('validateRejectNote', () => {
  it('requires non-empty trimmed text', () => {
    expect(validateRejectNote('')).toMatch(/却下理由/);
    expect(validateRejectNote('   ')).toMatch(/却下理由/);
  });

  it('accepts valid reason', () => {
    expect(validateRejectNote('予算の都合により却下')).toBeNull();
  });
});

describe('normalizeApproveNote', () => {
  it('uses default when empty', () => {
    expect(normalizeApproveNote('')).toBe('承認しました');
    expect(normalizeApproveNote('  ')).toBe('承認しました');
  });

  it('keeps custom note', () => {
    expect(normalizeApproveNote('承認済み・経理確認完了')).toBe('承認済み・経理確認完了');
  });
});
