## 2024-06-07 - Lazy initialization of Chess instances
**Learning:** Instantiating `new Chess(fen)` from `chess.js` is a relatively expensive operation that causes performance drops when placed at the top of reducers, as it executes for every dispatched action (even those that don't require board state).
**Action:** Lazily initialize `new Chess(fen)` only within the specific switch cases/execution paths that actually require it to manipulate or inspect the board state, ensuring proper variable scoping.
