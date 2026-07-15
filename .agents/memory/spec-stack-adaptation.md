---
name: Adapting a mismatched-stack spec to the project's native stack
description: What to do when a user-provided spec (e.g. Python/Flask/scikit-learn) doesn't match the monorepo's actual stack (Node/TS/Express/Postgres).
---

When a detailed spec assumes tooling the workspace doesn't have (e.g. real scikit-learn/Python in a Node/TS pnpm monorepo), don't silently reinterpret or silently comply by bolting on a second runtime. Ask the user once whether to adapt the same feature set to the project's native stack — if they confirm, rebuild every capability faithfully (same pages, same data, same outcomes) using native equivalents rather than dropping scope.

**Why:** Introducing a second language runtime (e.g. spinning up Python next to the Node/TS stack) fragments the project and breaks the monorepo's tooling conventions (workflows, codegen, deploy). A from-scratch native implementation keeps the app deployable and maintainable within the existing setup.

**How to apply:** For "ML model" style specs with no real ML runtime available, a legitimate approach is: generate a deterministic synthetic dataset from realistic domain reference data (e.g. per-category centroid + std-dev profiles), then implement small classifiers (k-NN, nearest-centroid, etc.) trained/evaluated in-process at startup. Report real held-out accuracy — never fabricate the numbers, even for a "just for show" analytics chart.
