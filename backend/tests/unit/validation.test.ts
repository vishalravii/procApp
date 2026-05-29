import { describe, expect, it } from 'vitest';
import {
  VALIDATION_MESSAGES,
  validateCreateRequest,
} from '../../src/domain/validation';

describe('validateCreateRequest', () => {
  it('accepts valid title and amount', () => {
    const result = validateCreateRequest({ title: 'モニター', amount: 5000 });
    expect(result).toEqual({ ok: true, value: { title: 'モニター', amount: 5000 } });
  });

  it('rejects empty title', () => {
    const result = validateCreateRequest({ title: '   ', amount: 100 });
    expect(result).toEqual({
      ok: false,
      message: VALIDATION_MESSAGES.TITLE_REQUIRED,
    });
  });

  it('rejects missing title', () => {
    const result = validateCreateRequest({ amount: 100 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toBe(VALIDATION_MESSAGES.TITLE_REQUIRED);
    }
  });

  it('rejects zero amount', () => {
    const result = validateCreateRequest({ title: '備品', amount: 0 });
    expect(result).toEqual({
      ok: false,
      message: VALIDATION_MESSAGES.AMOUNT_MIN,
    });
  });

  it('rejects negative amount', () => {
    const result = validateCreateRequest({ title: '備品', amount: -1 });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toBe(VALIDATION_MESSAGES.AMOUNT_MIN);
    }
  });

  it('rejects amount at or above 10 million', () => {
    const result = validateCreateRequest({ title: '備品', amount: 10_000_000 });
    expect(result).toEqual({
      ok: false,
      message: VALIDATION_MESSAGES.AMOUNT_MAX,
    });
  });
});
