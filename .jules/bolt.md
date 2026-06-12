## 2025-06-12 - Expensive Chess.js instantiation in Reducers
**Learning:** `new Chess(fen)` from `chess.js` is a relatively expensive operation that causes performance drops when called unconditionally at the top of reducers (e.g., `useReducer`).
**Action:** Always lazily initialize `new Chess()` or `new Chess(fen)` only within the specific execution paths (like specific action switch cases) that require it, ensuring proper variable scoping to prevent `ReferenceError`s.
