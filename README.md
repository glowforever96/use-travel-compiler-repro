# use-travel × React Compiler — `controls` method calls are frozen when read during render

Minimal reproduction for: **`controls.canBack()` / `controls.canForward()` read during render
are frozen under the React Compiler.** Getters like `controls.position` are *not* affected —
the bug is specific to **call expressions**.

## Run

```bash
npm install
npm run dev
```

## What to observe

Click **Add** a few times, then look at `src/App.jsx`:

- **left — read during render**
  - ❌ `controls.canBack()` (method call) — frozen at its first-render value; the Undo button never enables.
  - ✅ `controls.position` (getter) — stays reactive; updates every render.
- **right — `useSyncExternalStore(travels.subscribe, …)`**
  - ✅ `controls.canBack()` read through a subscription — reactive again.

`back()` / `forward()` work in all cases — only the in-render *method-call read* is stale.

## Why

`useTravelStore` returns `controls` as a stable, memoized reference (`useMemo(() => travels.getControls(), [travels])`,
and `getControls()` itself returns a cached object). The React Compiler memoizes the **result of
the method call** `controls.canBack()` keyed on that stable reference, so it is computed once and
never recomputed. A plain property read like `controls.position` is *not* memoized — the compiler
re-reads it every render, so it stays reactive (which is why it makes a useful contrast here).

Disable the compiler in `vite.config.js` and the left `canBack()` becomes reactive again —
confirming the compiler is the trigger.
