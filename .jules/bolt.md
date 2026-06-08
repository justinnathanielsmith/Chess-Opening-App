## 2026-06-08 - Expensive Chess Initialization
**Learning:** In this codebase, instantiating `new Chess(fen)` from `chess.js` is a relatively expensive operation that causes performance drops (e.g., in reducers). Ensure it is lazily initialized only within the specific execution paths that require it, ensuring proper variable scoping to prevent ReferenceErrors.
**Action:** When working with `chess.js`, only instantiate a new `Chess` object within the specific code blocks (like switch cases) that actually need it, rather than at the top of a function or reducer.
