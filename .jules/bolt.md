## 2024-05-24 - Expensive Parsing in Reducer Body
**Learning:** Instantiating `new Chess(fen)` from `chess.js` inside the top-level of a reducer body causes performance issues for actions that don't need it.
**Action:** Lazily instantiate `new Chess(fen)` only within specific execution paths that actually require it, ensuring variables are properly scoped.
