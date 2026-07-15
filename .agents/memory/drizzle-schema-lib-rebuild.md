---
name: Drizzle schema changes need a lib rebuild
description: New table/type exports from lib/db/src/schema don't propagate to consumers (e.g. api-server) until the lib's TS project reference build artifacts are refreshed.
---

After adding or editing files in `lib/db/src/schema/`, consumers that typecheck via TS project references (e.g. `artifacts/api-server`) can report `has no exported member 'xTable'` even though the source file clearly exports it and `pnpm --filter @workspace/db run push` succeeded.

**Why:** `lib/db` is a composite TS project; its consumers may resolve types against previously-built `dist/*.d.ts` output plus a cached `tsconfig.tsbuildinfo`, not the live `.ts` source. Pushing the DB schema (drizzle-kit) does not rebuild TS declaration output.

**How to apply:** After any schema file change, before re-running a dependent package's typecheck, run `npx tsc -b lib/db` (optionally after deleting `lib/db/tsconfig.tsbuildinfo` if it still looks stale).
