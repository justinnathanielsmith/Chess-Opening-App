## 2025-02-14 - Reducer Scope Bottlenecks
**Learning:** Instantiating expensive classes (`new Chess()`) eagerly at the top of a React reducer causes severe performance issues by executing on every state action, even when not needed.
**Action:** Always lazy load or scope class instantiation inside specific `case` blocks or `useMemo` hooks so they only execute when explicitly required by that exact intent.
