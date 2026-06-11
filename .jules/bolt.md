## 2024-06-11 - [Reducer Unnecessary Instantiation]
**Learning:** `new Chess(fen)` is an expensive operation that shouldn't be unconditionally instantiated at the root of a reducer if the reducer handles multiple unrelated action types.
**Action:** Always lazily load expensive objects only within the specific `case` blocks that need them.