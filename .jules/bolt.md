## 2024-05-24 - Optimizing Chess Engine Instantiation and Rendering in React
**Learning:** Instantiating `new Chess(fen)` on every render or reducer execution adds 2-3ms overhead that accumulates quickly, particularly during typing into inputs. Component updates in complex React apps should be memoized to prevent re-renders in heavy visual components like `BoardView` and `MoveHistory`.
**Action:** Always wrap heavy data transforms in `useMemo`, keep component definitions isolated with `React.memo`, and restrict expensive object instantiations to the paths that actually use them.
