## 2024-06-27 - Lazy initialization of Chess objects in Reducers
**Learning:** Instantiating `new Chess(fen)` from `chess.js` inside a React reducer on every dispatch is an expensive operation that degrades application performance, especially for unrelated state updates (like muting audio).
**Action:** Always lazy load or conditionally instantiate expensive objects (like `new Chess()`) inside the specific action blocks/switch cases that actually utilize them.
