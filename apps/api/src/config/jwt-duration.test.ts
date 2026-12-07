import { describe, it, expect } from 'vitest';
import { jwtDuration } from './index.js';

describe('jwtDuration', () => {
  it('reads bare digits as seconds, not as ms milliseconds', () => {
    expect(jwtDuration.parse('900')).toBe(900);
  });

  it('passes durations with a unit through to jsonwebtoken', () => {
    expect(jwtDuration.parse('15m')).toBe('15m');
    expect(jwtDuration.parse('7 days')).toBe('7 days');
  });

  it('rejects negative, unitless decimal and unknown-unit values', () => {
    expect(jwtDuration.safeParse('-15m').success).toBe(false);
    expect(jwtDuration.safeParse('1.5').success).toBe(false);
    expect(jwtDuration.safeParse('15 fortnights').success).toBe(false);
  });
});
