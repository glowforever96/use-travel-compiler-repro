import { useSyncExternalStore } from "react";
import { createTravels } from "travels";
import { useTravelStore } from "use-travel";

// Module-scope store so we also have access to `travels.subscribe` for the workaround column.
const travels = createTravels([], { maxHistory: 50, enableAutoFreeze: false });

export default function App() {
  const [items, setState, controls] = useTravelStore(travels);

  // ── BROKEN: read control values during render ────────────────────────────
  // Looks reactive, but the React Compiler memoizes these calls keyed on the
  // stable `controls` reference, so they freeze at their first-render value.
  const canUndoInRender = controls.canBack();
  const positionInRender = controls.position;

  // ── WORKS: subscribe to the store so the derived values are re-read on change ──
  const canUndoSubscribed = useSyncExternalStore(travels.subscribe, () =>
    travels.getControls().canBack(),
  );
  const positionSubscribed = useSyncExternalStore(travels.subscribe, () =>
    travels.getControls().position,
  );

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, lineHeight: 1.6 }}>
      <h2>use-travel × React Compiler — controls not reactive</h2>

      <p>
        Click <b>Add</b> a few times, then look at the two columns. Both read{" "}
        <code>canBack()</code>/<code>position</code> from the same store, but only the
        subscribed column updates.
      </p>

      <button onClick={() => setState((draft) => draft.push(draft.length + 1))}>
        Add ({items.length} items)
      </button>{" "}
      <button onClick={() => controls.back()}>back()</button>{" "}
      <button onClick={() => controls.forward()}>forward()</button>

      <div style={{ display: "flex", gap: 32, marginTop: 24 }}>
        <fieldset style={{ borderColor: "#d33" }}>
          <legend>❌ read during render (compiler-frozen)</legend>
          <div>
            canBack(): <b>{String(canUndoInRender)}</b>
          </div>
          <div>
            position: <b>{positionInRender}</b>
          </div>
          <button disabled={!canUndoInRender}>Undo (stays disabled)</button>
        </fieldset>

        <fieldset style={{ borderColor: "#393" }}>
          <legend>✅ useSyncExternalStore (reactive)</legend>
          <div>
            canBack(): <b>{String(canUndoSubscribed)}</b>
          </div>
          <div>
            position: <b>{positionSubscribed}</b>
          </div>
          <button disabled={!canUndoSubscribed}>Undo (enables)</button>
        </fieldset>
      </div>

      <p style={{ marginTop: 24, color: "#666" }}>
        Note: <code>back()</code>/<code>forward()</code> work regardless — only the{" "}
        <i>derived reads</i> (<code>canBack()</code>, <code>position</code>) are stale on the
        left. Turn the React Compiler off in <code>vite.config.js</code> and the left column
        becomes reactive again, confirming the compiler is what freezes it.
      </p>
    </div>
  );
}
