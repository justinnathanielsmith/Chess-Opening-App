## 2024-05-18 - Lazy Initialization of Game Logic in Reducers
**Learning:** Instantiating `new Chess(fen)` at the top level of a reducer is an anti-pattern in this architecture, as it executes expensive game logic parsing on every single action dispatch (e.g., UI toggles, state resets) even when the action doesn't require game validation.
**Action:** Always verify that expensive instantiations inside reducers or loops are lazy-loaded or scoped strictly to the execution paths (like specific `switch` cases) that actually require them to avoid unnecessary performance overhead.
