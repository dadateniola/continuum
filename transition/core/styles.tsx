// The engine's own CSS: the boxes every page sits in, and the default stage,
// layers and 404 page. Plain CSS, so the engine needs no CSS framework.
//
// - Rendered by TransitionProvider as a React 19 <style href precedence>:
//   it's in the server's HTML (no flash before hydration) and only once.
// - In `@layer components`: a site's own CSS wins. With Tailwind, utility
//   classes override it (they're in a later layer); without, any normal
//   stylesheet does (unlayered CSS beats layers).
// - Keyed on the data attributes the engine renders, and `continuum-*`
//   classes for the defaults.
//
// Transitions animate these elements with inline styles; nothing here is
// inline, so what a transition leaves behind is easy to see (and revert).

const CSS = `@layer components {
  /* The viewport: one fixed box every page sits in */
  [data-viewport] { position: fixed; inset: 0; isolation: isolate; }

  /* One page: the frame (the engine's), the stage (what transitions animate) */
  [data-stage-frame], [data-stage] { position: absolute; inset: 0; }
  [data-stage] { overflow: hidden; }

  /* Each page scrolls on its own. Isolated, so z-indexes in a page can't
     rise above its portal slot. Still while a modal is open. */
  [data-scroller] {
    position: absolute; inset: 0; isolation: isolate;
    overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain;
  }
  [data-scroller][data-locked] { overflow-y: hidden; }
  [data-stage-content] { position: relative; width: 100%; min-height: 100%; contain: paint; }

  /* The page's portal slot: click-through, except for what's in it */
  [data-stage-portal] { position: absolute; inset: 0; pointer-events: none; }
  [data-stage-portal] > * { pointer-events: auto; }

  /* Screen layers: one fixed host, one box per page inside it */
  [data-screen-layers] { position: fixed; inset: 0; pointer-events: none; }
  [data-screen-layers-for] { position: absolute; inset: 0; }

  /* Defaults (core/defaults.tsx): a solid stage in the page colour… */
  .continuum-stage { background-color: Canvas; }
  /* …the layers the presets use… */
  .continuum-layer { position: absolute; inset: 0; pointer-events: none; }
  .continuum-overlay { background-color: #000; opacity: 0; }
  .continuum-curtain { background-color: CanvasText; visibility: hidden; }
  /* …and a plain 404 page */
  .continuum-not-found {
    min-height: 100dvh; display: grid; place-content: center; gap: 1rem;
    padding: 2rem; text-align: center;
  }
  .continuum-not-found h1 { font-size: 1.875rem; font-weight: 600; }
  .continuum-not-found a { text-decoration: underline; }
}`;

/** The engine's stylesheet (TransitionProvider renders it). */
export const EngineStyles = () => (
  <style href="continuum-engine" precedence="default">
    {CSS}
  </style>
);

/** Joins class names, skipping empty ones. */
export const classNames = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ") || undefined;
