## 2026-06-28 - [Reducer Performance Bottleneck with chess.js]
**Learning:** Instantiating `new Chess(fen)` from `chess.js` is a relatively expensive operation that causes noticeable performance drops when executed unconditionally inside a React reducer, especially for actions that don't need it (like toggling mute or receiving an evaluation).
**Action:** Ensure `chess.js` instances are lazily initialized only within the specific execution paths (action cases) that require them, rather than at the top of the reducer function.
