## 2024-05-14 - Lazy Initialize chess.js in Reducers
**Learning:** Instantiating `new Chess(state.fen)` inside a reducer creates an expensive object on every dispatched action. For actions like toggling mute or evaluating an external score, this results in completely wasted cycles.
**Action:** Always lazily initialize heavy objects (`chess.js` instances, parsers) strictly inside the code branches (switch cases) that actually require them to avoid unnecessary performance overhead.
