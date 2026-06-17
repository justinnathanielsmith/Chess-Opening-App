## 2024-05-15 - [Avoid Unconditional Instantiation in Reducers]
**Learning:** Instantiating `new Chess(fen)` from `chess.js` unconditionally inside a React reducer causes performance drops, as it runs for every action, even those not requiring chess logic (e.g., UI state toggles).
**Action:** Always lazily initialize expensive objects like `new Chess()` within the specific execution paths (switch cases) that require them, ensuring proper variable scoping to prevent ReferenceErrors.
