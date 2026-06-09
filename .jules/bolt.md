## 2024-06-09 - Lazy Load Expensive Reducer Logic
**Learning:** Instantiating `new Chess(fen)` from `chess.js` inside the top level of a React reducer causes an unnecessary and measurable performance drop on every single action dispatch (e.g., purely UI state updates like `TOGGLE_MUTE` or async responses like `EVALUATION_RECEIVED`).
**Action:** Always verify if expensive class initializations or calculations are lazily scoped strictly to the action types (`case` blocks) that absolutely require them.
