import { describe, it, expect } from 'vitest';
import { formatYen, formatYenCompact } from '../../utils/format';

describe('formatYen', () => {
  it('formats with ja-JP grouping', () => {
    expect(formatYen(85000)).toBe('85,000');
  });
});

describe('formatYenCompact', () => {
  it('formats thousands as k', () => {
    expect(formatYenCompact(85000)).toBe('¥85k');
  });

  it('formats millions as M', () => {
    expect(formatYenCompact(1_500_000)).toBe('¥1.5M');
  });

  it('formats small amounts with locale', () => {
    expect(formatYenCompact(500)).toBe('¥500');
  });
});
