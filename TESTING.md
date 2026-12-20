# Browser validation — WILDORA X

Checked on **20 December 2026** using headless Chrome on Windows. Tests run against the actual local static site with Playwright. The reproducible suite is `tests/browser.cjs`; run it with `npm test` after installing the development dependency and a supported browser.

## Passing interaction groups

1. Generated-art intro loads real assets, starts muted, finishes automatically and respects tab-session playback.
2. All five world images load; Frozen Kingdom does not invent polar animals. Habitat exploration applies a real filter.
3. Category, habitat and continent filters, text search, no-results messaging and reset.
4. Field Lens changes real background-image sampling with pointer movement, changes magnification, and supports keyboard movement.
5. Editorial, Immersive, Spatial and Wild Vision modes; spatial scrolling and depth control.
6. Viewer next/previous and keyboard navigation, related recommendations, recently viewed collection, zoom/pan, original JPEG download, fullscreen, focus restoration and persisted favourites.
7. Field-guide records switch correctly, have source links, and leave the unverified bird-of-prey species unassigned.
8. Opt-in ambient audio starts/stops through a user action; volume controls and world-specific sound settings update.
9. Intro replay, skip, optional intro sound, close/focus restoration, theme persistence and expedition navigation.
10. No document-level horizontal overflow at **1920, 1440, 1024, 768, 600, 390 and 320px**, checked across Editorial, Immersive and Spatial modes.
11. Mobile touch emulation: inspect-then-open Field Lens behaviour, viewer swipe and two-finger pinch without accidental navigation.
12. Reduced-motion static opening, usable flat Spatial mode and non-canvas fallback.
13. Failed cinematic-image loads and blocked local/session storage do not trap visitors or break the core gallery.
14. Every bundled raster/vector image responds successfully; visible buttons have nonempty accessible names. No uncaught page exceptions or failed normal-path local asset responses.
15. JavaScript-disabled visitors can access all eight original photographs directly.

## Visual review

Desktop and phone screenshots were inspected for the opening, hero, environmental selector, collection controls, Field Lens, Spatial mode, field guide and viewer. Mobile rainforest framing was revised after review so the panther's face remains visible. The hero's mobile image source was raised to the compressed 1280px preview to avoid excessive upscaling of the wide artwork.

Development screenshots and the JSON test result are written under `.formatter-cache/test-artifacts/`, which is ignored by Git. They are not production dependencies.

## Limits of these checks

- Phone tests use Chromium mobile/touch emulation, not physical Android/iPhone hardware.
- Safari, Firefox and real-device browser fullscreen/gesture behaviour need separate manual verification.
- Audio controls and Web Audio state were tested; subjective listening quality was not certified.
- Nonempty control-name checks and keyboard interactions are not a complete WCAG audit or screen-reader assessment.
- No measured FPS, GPU benchmark, Lighthouse score, search ranking or cross-platform social-card rendering claim is made.
- Tests validate local assets and the presence of real source links. They do not continuously monitor every external attribution/reference page.
- No 3D panther, running cycle, animal leap or generated video is claimed as tested or implemented; the documented original-art fallback is what ships.

## Reproduce

```sh
npm ci
npx playwright install chromium
npm run check
npm test
```

On Windows, an installed Chrome or Edge can be used automatically. `WILDORA_BROWSER` optionally supplies an executable path. Tests create and close their own temporary localhost server; a development server can stay open independently.
