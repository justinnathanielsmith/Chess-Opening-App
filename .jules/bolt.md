## 2024-10-24 - Lazy Initialization of Chess Instance in Reducer
**Learning:** In React reducers running frequently, placing expensive instantiations (like `new Chess(state.fen)`) at the top level of the reducer causes performance drops because it runs for *every* action dispatched, even those that don't need it (e.g., toggling mute or simple state updates).
**Action:** Always scope expensive object instantiations locally to the specific action cases that require them, rather than at the root of the reducer function.
