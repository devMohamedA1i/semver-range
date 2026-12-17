# sdk-semver-range

Lightweight SemVer parser, comparator (incl. prerelease rules), and range satisfier (`^`, `~`, comparators, `||` unions) for Node/Edge runtimes. A TypeScript package for TypeScript SDK primitives, auth, telemetry, and developer tooling that runs locally, with a test suite designed to pass completely offline.

## Problem

Dependency ranges encode subtle caret semantics for 0.x versions. This engine implements npm-style ranges with correct prerelease ordering and max-satisfying selection.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { satisfiesRange, maxSatisfying } from './src/index';
satisfiesRange('1.5.0', '^1.2.0');
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Comparators AND within a group; `||` splits alternatives. Caret locks the leftmost non-zero component (0.x: minor/patch), tilde locks major.minor; prereleases sort below releases with numeric identifiers compared numerically.

## Usage

```ts
maxSatisfying(['1.0.0', '1.9.0', '2.0.0'], '^1.0.0'); // '1.9.0'
```

## License

Apache-2.0. See [LICENSE](LICENSE).
