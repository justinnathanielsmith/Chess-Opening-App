## 2024-05-18 - Lazy initialization of Chess object
**Learning:** In this codebase, instantiating `new Chess(fen)` from `chess.js` is a relatively expensive operation that causes performance drops (e.g., in reducers).
**Action:** Ensure it is lazily initialized only within the specific execution paths that require it, rather than eagerly at the top of a function or reducer. Ensure proper variable scoping to prevent ReferenceErrors.
