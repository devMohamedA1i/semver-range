export interface SemVer {
  major: number;
  minor: number;
  patch: number;
  prerelease: string[];
}

export function parseSemver(text: string): SemVer {
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(text.trim());
  if (!match) throw new Error(`invalid semver: ${text}`);
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

export function formatSemver(v: SemVer): string {
  const base = `${v.major}.${v.minor}.${v.patch}`;
  return v.prerelease.length ? `${base}-${v.prerelease.join('.')}` : base;
}

function compareIdentifiers(a: string, b: string): number {
  const aNum = /^\d+$/.test(a);
  const bNum = /^\d+$/.test(b);
  if (aNum && bNum) return Number(a) - Number(b);
  if (aNum) return -1;
  if (bNum) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

export function compareSemver(a: string | SemVer, b: string | SemVer): number {
  const va = typeof a === 'string' ? parseSemver(a) : a;
  const vb = typeof b === 'string' ? parseSemver(b) : b;
  if (va.major !== vb.major) return va.major - vb.major;
  if (va.minor !== vb.minor) return va.minor - vb.minor;
  if (va.patch !== vb.patch) return va.patch - vb.patch;
  if (va.prerelease.length === 0 && vb.prerelease.length === 0) return 0;
  if (va.prerelease.length === 0) return 1;
  if (vb.prerelease.length === 0) return -1;
  const len = Math.max(va.prerelease.length, vb.prerelease.length);
  for (let i = 0; i < len; i += 1) {
    if (i >= va.prerelease.length) return -1;
    if (i >= vb.prerelease.length) return 1;
    const diff = compareIdentifiers(va.prerelease[i], vb.prerelease[i]);
    if (diff !== 0) return diff;
  }
  return 0;
}

function satisfiesComparator(version: SemVer, comparator: string): boolean {
  const trimmed = comparator.trim();
  if (trimmed === '*' || trimmed === '') return true;
  if (trimmed.startsWith('^')) {
    const base = parseSemver(trimmed.slice(1).trim());
    if (compareSemver(version, base) < 0) return false;
    const upper: SemVer = base.major > 0
      ? { major: base.major + 1, minor: 0, patch: 0, prerelease: [] }
      : base.minor > 0
        ? { major: 0, minor: base.minor + 1, patch: 0, prerelease: [] }
        : { major: 0, minor: 0, patch: base.patch + 1, prerelease: [] };
    return compareSemver(version, upper) < 0;
  }
  if (trimmed.startsWith('~')) {
    const base = parseSemver(trimmed.slice(1).trim());
    const upper: SemVer = { major: base.major, minor: base.minor + 1, patch: 0, prerelease: [] };
    return compareSemver(version, base) >= 0 && compareSemver(version, upper) < 0;
  }
  const match = /^(>=|<=|>|<|=)?\s*(.+)$/.exec(trimmed);
  if (!match) return false;
  const op = match[1] ?? '=';
  const target = parseSemver(match[2].trim());
  const cmp = compareSemver(version, target);
  switch (op) {
    case '>=': return cmp >= 0;
    case '<=': return cmp <= 0;
    case '>': return cmp > 0;
    case '<': return cmp < 0;
    default: return cmp === 0;
  }
}

export function satisfiesRange(version: string, range: string): boolean {
  const v = parseSemver(version);
  // OR groups separated by ||
  return range.split('||').some((group) =>
    group.trim().split(/\s+/).filter(Boolean).every((c) => satisfiesComparator(v, c)),
  );
}

export function maxSatisfying(versions: string[], range: string): string | null {
  let best: string | null = null;
  for (const candidate of versions) {
    if (!satisfiesRange(candidate, range)) continue;
    if (best === null || compareSemver(candidate, best) > 0) best = candidate;
  }
  return best;
}
