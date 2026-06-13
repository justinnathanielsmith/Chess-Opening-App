## 2024-06-13 - [Performance] Lazy init new Chess instances
**Learning:** In this codebase, instantiating `new Chess(fen)` from `chess.js` is an expensive operation that causes performance drops if executed on every reducer action (like TOGGLE_MUTE or EVALUATION_RECEIVED).
**Action:** Always lazily initialize `new Chess(fen)` only within the specific execution paths (case blocks) that actually require the instance, ensuring proper variable scoping to prevent ReferenceErrors.
