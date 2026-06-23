# use-travel × React Compiler — `controls` not reactive when read during render

Minimal reproduction for: **`controls.canBack()` / `controls.canForward()` / `controls.position`
read during render are frozen under the React Compiler.**

## Run

```bash
npm install
npm run dev
```

## What to observe

Click **Add** a few times, then compare the two columns in `src/App.jsx`:

- **❌ left** — values read directly during render (`controls.canBack()`, `controls.position`).
  They stay frozen at their first-render value. The Undo button never enables.
- **✅ right** — the same values read through `useSyncExternalStore(travels.subscribe, …)`.
  They update on every change.

`back()` / `forward()` work in both cases — only the *derived reads* are stale on the left.

## Why

`useTravelStore` returns `controls` as a stable, memoized reference (`useMemo(() => travels.getControls(), [travels])`,
and `getControls()` itself returns a cached object). The React Compiler memoizes
`controls.canBack()` keyed on that stable reference, so it is computed once and never recomputed.

Disable the compiler in `vite.config.js` and the left column becomes reactive again — confirming
the compiler is the trigger.
