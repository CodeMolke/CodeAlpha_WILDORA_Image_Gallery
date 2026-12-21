# Architecture — Beyond the Untamed

## Deployment model

A static site with no runtime package installation or build. `index.html` loads the local catalogue and core gallery as deferred scripts, followed by `scripts/realm.js` as a native module. `vercel.json` selects static hosting, skips dependency installation/build and serves the repository root. GitHub Pages can serve the same relative paths.

The source remains readable without a bundler. The existing photograph URLs are preserved. Generated artwork and production-film references are separate from the documentary catalogue. Development tests use Playwright and a development-only FFmpeg executable; neither library is loaded by the website.

## State boundaries

`script.js` owns category/search/saved state, gallery rendering, the photography theatre, zoom/pan and focus restoration. A small frozen `window.Wildora` boundary exposes catalogue data and operations, not mutable internal state.

Optional modules communicate through `wildora:gallery`, `wildora:view`, `wildora:reset`, `wildora:saved`, `wildora:quality`, `wildora:motion` and `wildora:environment` events.

- `discovery.js`: habitat/range/collection filters, gallery modes, source-backed field records and local recommendations.
- `field-lens.js`: samples the real photograph under pointer/touch/keyboard input; accounts for image fit and focal position.
- `navigation.js`: native fullscreen menu, focus restoration, active sections, quality preference and ambient-motion pause.
- `cinematic.js`: native video lifecycle, supplied-source validation, autoplay and reduced-motion decisions, pause/skip/replay, loading/playback failures, session persistence and decoder cleanup.
- `animal-portal.js`: augments the same native photography dialog with a habitat interpretation, real catalogue portrait, environmental particles and sourced notes. It does not create a second overlapping viewer.
- `environment.js`: world switching, bounded Canvas 2D particles and opt-in synthesized ambience.
- `utils.js`: abortable listeners, safe storage and motion/quality helpers.

## Video availability is explicit

`data/cinematic.json` contains no movie sources by default. The controller does not synthesize a run from image frames, guess a media URL, or delay access to the gallery. A real source enables the movie and replay control. Mobile sources can be supplied separately. Reduced-motion/data-saving visitors skip automatic playback and can choose to replay.

The player prefers supported local MIME types, tries an alternate configured source after a media error, uses real buffered/time ranges for progress, and has a timeout for stalled playback. Closing pauses and releases the video source. A monotonically increasing play request protects against stale play-promise errors during skip or source changes.

## Rendering budget

Automatic quality resolves to Lite on phones, data-saving connections and the existing low-capability hint; other devices use Balanced. Ultra is an explicit user choice. No WebGL renderer or GPU fingerprint is requested.

| Quality | Particles per active surface | Maximum DPR |
| --- | --- | --- |
| Ultra | 72 | 1.75 |
| Balanced | 36 | 1.25 |
| Lite | 10 | 1 |

Observers pause offscreen canvases. Hidden tabs stop drawing and close audio. Quality changes reallocate bounded canvas buffers and particle arrays; no context is recreated unnecessarily. Reduced motion and the user's pause setting suppress ambient movement. The gallery does not depend on a canvas, shader or 3D driver.

## Lifecycle and accessibility

A shared AbortController scopes optional event listeners. Canvas frames and observers are disposed when leaving the document; persisted back/forward-cache pages retain their mounted state. Audio contexts and media sources close or pause on exit.

Native dialogs provide modal focus containment. Controls are labelled, Escape/skip paths remain available, selected-image viewing restores the opening control, and menu links move focus to the destination section. The viewport can scroll when content exceeds the available height. LocalStorage/sessionStorage failures affect persistence only.

## Styles

- `style.css`: existing core gallery, page foundation and viewer.
- `realm.css`: worlds, discovery, actual magnification and spatial exhibition.
- `beyond.css`: new hero direction, fullscreen navigation, native video, Contact Sheet, Animal Portal and five-phase expedition.

The files load in this order so the upgrade layer can preserve existing gallery behaviour. Native layout and custom properties handle responsive composition. No extra shader framework is installed for decorative effects alone.
