## 2024-05-24 - Lazy Instantiation of `new Chess()` in Reducers
**Learning:** In this codebase, instantiating `new Chess(fen)` from `chess.js` is a relatively expensive operation that causes performance drops (e.g., in reducers) when executed on every state update, even when not needed.
**Action:** Ensure `new Chess()` is lazily initialized only within the specific execution paths that require it, ensuring proper variable scoping to prevent ReferenceErrors.
