import { useSyncExternalStore } from "react";
import { createTravels } from "travels";
import { useTravelStore } from "use-travel";

// Module-scope store so we also have access to `travels.subscribe` for the workaround column.
const travels = createTravels([], { maxHistory: 50, enableAutoFreeze: false });

export default function App() {
  const [items, setState, controls] = useTravelStore(travels);

  // ── Read control values during render ────────────────────────────────────
  // canBack() is a METHOD CALL → the React Compiler memoizes the result keyed on
  // the stable `controls` reference, so it FREEZES at its first-render value.
  const canBackInRender = controls.canBack();
  // position is a GETTER (property read) → the compiler re-reads it every render,
  // so it stays REACTIVE. The contrast proves the bug is specific to call expressions.
  const positionInRender = controls.position;

  // ── Workaround: subscribe so the method-call result is re-read on change ───
  const canBackSubscribed = useSyncExternalStore(travels.subscribe, () =>
    travels.getControls().canBack(),
  );

  return (
    <div style={{ fontFamily: "system-ui", padding: 24, lineHeight: 1.6 }}>
      <h2>use-travel × React Compiler — controls method calls are frozen</h2>

      <p>
        Click <b>Add</b> a few times. Under the React Compiler, <code>canBack()</code> (a
        method call) read during render freezes, while <code>position</code> (a getter) stays
        reactive — only call expressions are memoized on the stable <code>controls</code> ref.
      </p>

      <button onClick={() => setState((prev) => [...prev, prev.length + 1])}>
        Add ({items.length} items)
      </button>{" "}
      <button onClick={() => controls.back()}>back()</button>{" "}
      <button onClick={() => controls.forward()}>forward()</button>

      <div style={{ display: "flex", gap: 32, marginTop: 24 }}>
        <fieldset style={{ borderColor: "#d33" }}>
          <legend>read during render</legend>
          <div>
            ❌ <code>canBack()</code> (method): <b>{String(canBackInRender)}</b> — frozen
          </div>
          <div>
            ✅ <code>position</code> (getter): <b>{positionInRender}</b> — reactive
          </div>
          <button disabled={!canBackInRender}>Undo (stays disabled)</button>
        </fieldset>

        <fieldset style={{ borderColor: "#393" }}>
          <legend>✅ useSyncExternalStore (workaround)</legend>
          <div>
            <code>canBack()</code>: <b>{String(canBackSubscribed)}</b> — reactive
          </div>
          <button disabled={!canBackSubscribed}>Undo (enables)</button>
        </fieldset>
      </div>

      <p style={{ marginTop: 24, color: "#666" }}>
        Note: <code>back()</code>/<code>forward()</code> work regardless — only the in-render{" "}
        <i>method-call read</i> (<code>canBack()</code>) is stale. Turn the React Compiler off
        in <code>vite.config.js</code> and the left <code>canBack()</code> becomes reactive
        again, confirming the compiler is what freezes it.
      </p>
    </div>
  );
}
