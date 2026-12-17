import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, isoWeekday, localDayKey } from './date';

describe('local day helpers', () => {
  it('keys a late-night local time to that calendar day', () => {
    expect(localDayKey(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(localDayKey(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01');
  });

  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('counts days across a DST change (Europe rules)', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30');
  });

  it('returns ISO weekdays with Monday = 1', () => {
    expect(isoWeekday('2026-12-21')).toBe(1); // Monday
    expect(isoWeekday('2026-12-27')).toBe(7); // Sunday
  });
});
