import { describe, expect, it } from 'vitest';
import { compareSemver, maxSatisfying, parseSemver, satisfiesRange } from '../src/index';

describe('semver', () => {
  it('parses and compares including prereleases', () => {
    expect(parseSemver('1.2.3-beta.1').prerelease).toEqual(['beta', '1']);
    expect(compareSemver('1.0.0-alpha', '1.0.0')).toBeLessThan(0);
    expect(compareSemver('1.0.0-alpha.2', '1.0.0-alpha.10')).toBeLessThan(0);
    expect(compareSemver('2.0.0', '1.9.9')).toBeGreaterThan(0);
  });

  it('satisfies caret, tilde, and compound ranges', () => {
    expect(satisfiesRange('1.5.0', '^1.2.0')).toBe(true);
    expect(satisfiesRange('2.0.0', '^1.2.0')).toBe(false);
    expect(satisfiesRange('1.2.9', '~1.2.0')).toBe(true);
    expect(satisfiesRange('1.3.0', '~1.2.0')).toBe(false);
    expect(satisfiesRange('1.5.0', '>=1.0.0 <2.0.0')).toBe(true);
    expect(satisfiesRange('0.2.9', '^0.2.3')).toBe(true);
    expect(satisfiesRange('0.3.0', '^0.2.3')).toBe(false);
  });

  it('maxSatisfying picks the highest match or null', () => {
    expect(maxSatisfying(['1.0.0', '1.9.0', '2.0.0'], '^1.0.0')).toBe('1.9.0');
    expect(maxSatisfying(['0.1.0'], '^1.0.0')).toBeNull();
  });
});
