import { describe, expect, it } from 'vitest';
import { formatCount, formatCountLabel, formatDuration, formatTimeAgo } from './format.js';

describe('formatDuration', () => {
  it.each([
    ['PT1M5S', '1:05'],
    ['PT9S', '0:09'],
    ['PT15M', '15:00'],
    ['PT1H2M3S', '1:02:03'],
    ['PT2H', '2:00:00'],
    ['P1DT2H1S', '26:00:01'],
    ['P0D', null],
    ['nonsense', null],
    [null, null],
  ])('%s -> %s', (input, expected) => expect(formatDuration(input)).toBe(expected));
});

describe('formatCount', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1K'],
    [1422, '1.4K'],
    [986655, '986.7K'],
    [1_500_000, '1.5M'],
    [12_345_678_901, '12.3B'],
    [null, null],
    [undefined, null],
  ])('%s -> %s', (input, expected) => expect(formatCount(input)).toBe(expected));

  it('adds a noun', () => {
    expect(formatCountLabel(1, 'view')).toBe('1 view');
    expect(formatCountLabel(500, 'subscriber')).toBe('500 subscribers');
    expect(formatCountLabel(null, 'view')).toBeNull();
  });
});

describe('formatTimeAgo', () => {
  const now = Date.parse('2026-06-15T12:00:00Z');
  it.each([
    ['2026-06-15T11:59:30Z', 'just now'],
    ['2026-06-15T11:59:00Z', '1 minute ago'],
    ['2026-06-15T09:00:00Z', '3 hours ago'],
    ['2026-06-13T12:00:00Z', '2 days ago'],
    ['2026-03-15T12:00:00Z', '3 months ago'],
    ['2024-01-05T12:00:00Z', 'Jan 5, 2024'],
    ['not a date', null],
    [null, null],
  ])('%s -> %s', (input, expected) => expect(formatTimeAgo(input, now)).toBe(expected));
});
