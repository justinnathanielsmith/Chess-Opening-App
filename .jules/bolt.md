## 2024-05-24 - Expensive chess.js instantiations in reducers
**Learning:** `new Chess(fen)` is a surprisingly expensive operation in this codebase. Instantiating it unconditionally at the top level of a reducer causes performance drops on every state update, including those completely unrelated to board state (like muting audio or marking a session complete).
**Action:** Always lazily instantiate `new Chess(fen)` only within the specific switch cases/execution paths that require board manipulation, ensuring proper variable scoping.
