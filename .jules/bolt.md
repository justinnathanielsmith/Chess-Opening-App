## 2026-06-05 - Expensive Chess Initialization
**Learning:** Instantiating `new Chess(fen)` in the global scope of a React reducer causes performance issues on every state update.
**Action:** Lazily initialize `new Chess(fen)` only inside the specific `case` blocks that require it.
