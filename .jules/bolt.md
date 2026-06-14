## 2024-06-14 - Lazy Chess Instantiation in Reducers
**Learning:** Instantiating `new Chess(fen)` from `chess.js` is a relatively expensive operation. Putting it at the top level of a React reducer causes it to run on every dispatched action (like UI toggles or evaluation updates), causing unnecessary frame drops.
**Action:** Always lazily instantiate `new Chess()` or `new Chess(fen)` inside the specific switch cases/execution paths that actually require board validation or move generation.
