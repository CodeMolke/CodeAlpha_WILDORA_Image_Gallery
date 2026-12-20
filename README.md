# WILDORA — Enter the Wild

A wildlife photography exhibition by **Shubham Molke**, built for the **CodeAlpha Frontend Development Internship · Task 1: Image Gallery**.

Eight local photographs, a cinematic photographic opening, a living collection and a four-chapter expedition. Built with semantic HTML, responsive CSS and vanilla JavaScript. No runtime dependencies, remote fonts, API keys or build step.

## Run locally

Open `index.html` directly in a modern browser, or use VS Code's Live Server extension. A local HTTP server is recommended for consistent fullscreen, download and browser-storage behaviour.

## Explore

- **Opening:** an approximately eight-second photographic overture on desktop, with a shorter mobile version. A dark leopard photograph, moving atmosphere and three abstract cuts lead to the WILDORA wordmark, then dissolve into the homepage.
- **Skip and replay:** skip at any time, press Escape, or choose “Replay the opening” in Our Story. The intro plays once per browser-tab session. Direct section links bypass it.
- **Loading:** the progress indicator counts actual image load completions, not elapsed animation time. Failed or stalled assets return visitors to the gallery. The percentage describes the two intro photographs, not every image on the page.
- **Optional sound:** muted by default. “Sound on” creates an original, quiet ambient chord using the Web Audio API after a user gesture. It is not a wildlife recording. Sound stops when the intro ends or the tab becomes hidden.
- **Collection:** an asymmetrical grid, restrained perspective movement, a pointer spotlight and scroll reveals. Original photographs are retained.
- **Filters:** Big cats, Mammals, Birds, Marine life, Reptiles, Rainforest Wildlife and African Safari. These are overlapping groups: a sea turtle belongs to both Marine life and Reptiles. Only groups with photographs appear.
- **Search:** searches names, titles, habitats, descriptions, field-guide labels and categories. Reset restores the full collection.
- **Wild Vision:** observation framing, a focus transition and species notes in both the collection and viewer. The switch is optional; it does not affect filtering or navigation.
- **Photograph theatre:** a native modal dialog with contained original images, image expansion on supported desktop devices, previous/next controls, thumbnail filmstrip, fullscreen where available, favourite controls, attribution and original JPEG downloads.
- **Expedition:** scroll through the African grasslands, rainforest, mountains and ocean. A sticky photograph crossfades to match the chapter nearest the reading line. On phones the photo stays above the chapter text.
- **Preferences:** favourite IDs and the light/dark theme are stored locally. The collection continues to work if browser storage is unavailable.

## Viewer controls

| Action          | Control                                                                        |
| --------------- | ------------------------------------------------------------------------------ |
| Previous / next | Arrow keys, arrow buttons or horizontal swipe at normal zoom                   |
| Open / close    | Select a photograph / close button or Escape                                   |
| Zoom            | Tap or click the image, `Z`, the zoom button, mouse wheel, or two-finger pinch |
| Pan             | Drag while zoomed                                                              |
| Fullscreen      | `F` or fullscreen button; availability depends on the browser                  |
| Save            | Heart button; saved photographs are accessible in the header                   |
| Download        | Download arrow; saves the original JPEG                                        |

Zoom is bounded between 1× and 4×. Navigation resets zoom. Pinching does not trigger a swipe. The modal traps keyboard focus through the native dialog behaviour and returns focus to the opening control when closed. Closing also releases the page scroll lock.

## Cinematic asset limitation

**No licensed, anatomically animated black-panther GLB/GLTF or original panther video was supplied with this project.** The bundled assets are eight still photographs. The project therefore deliberately uses a polished photographic fallback based on the credited leopard image. It does not present the spotted leopard as a black panther and does not imitate a running or leaping animal with a sliding image, emoji or CSS figure.

The fallback does not include a realistic panther chase, muscle simulation, paw impacts or a lens-crossing animal silhouette. The three cuts are abstract typography transitions. A production panther sequence would require a separately sourced asset with documented redistribution rights or an original rendered film. No unavailable media URLs are referenced.

## Accessibility and performance

- Native links, buttons, dialog focus handling, visible focus rings and a skip link.
- Labels for icon controls; live result counts and save notifications.
- Reduced-motion visitors get a short static welcome. Parallax, perspective, shared-image movement, animated atmosphere and scroll animation are disabled.
- Fine-pointer effects are disabled for touch, data-saving connections and devices reporting four or fewer logical processors. The native cursor remains available.
- Responsive WebP previews at 640px and 1280px, with JPEG fallbacks through `picture`. The viewer and download retain the 1600px original files.
- Lazy loading and asynchronous image decoding in the gallery. The opening prepares only its two images; the rest loads progressively.
- Scroll and pointer work is scheduled through `requestAnimationFrame`. No perpetual JavaScript rendering loop.
- CSS and the native Web Animations API handle motion. There is no WebGL renderer, canvas pixel-ratio cost or GPU feature requirement; the core gallery works without 3D support.
- Exact species are not asserted for the bird of prey, toucan, sea turtle or African elephant where the supplied metadata does not independently verify them. Habitat descriptions are descriptive, not claimed capture coordinates.
- Without JavaScript, direct links to all eight originals remain available. Filters, intro, saved collection and modal controls require JavaScript.

## Files

```text
index.html        Semantic page, expedition, intro and viewer
style.css         Theme, layouts, motion and responsive behaviour
photos.js         Eight photograph records and original attribution
script.js         Gallery, gestures, preferences, intro and motion
assets/           Original JPEGs and responsive WebP previews
PHOTO_CREDITS.md  Photographer attribution and source links
.gitignore        Local files excluded from version control
```

Readable formatting is kept directly in the source files; no formatter configuration is required.

## GitHub and Vercel

Commit the complete project, including `photos.js` and all WebP previews. Local tooling caches are ignored.

```sh
git add .
git commit -m "Build cinematic Wildora wildlife experience"
git push
```

For Vercel, import the GitHub repository and choose **Other** as the framework preset. Set the root directory to the folder containing `index.html`. Leave the build and install commands empty and use the root directory as the static output. No environment variables or SPA rewrite rules are required. Future pushes to the connected production branch deploy automatically.

For GitHub Pages, publish `main` and `/ (root)` when `index.html` is at the repository root. Relative asset paths also work under a repository subpath.

## Validation

Development checks use JavaScript syntax validation and headless Chrome browser interaction tests. Temporary tooling and screenshots live in the ignored `.formatter-cache/` directory, not in production source. Browser checks cover intro playback, session behaviour, filtering, search, saved photos, Wild Vision, viewer navigation, downloads, zoom/pan, fullscreen, expedition chapters and responsive widths. Real iPhone/Android hardware and Safari require a separate device check; fullscreen availability and gesture behaviour can vary by browser.

## Credits

Photography is attributed on every card and in the viewer. See [PHOTO_CREDITS.md](PHOTO_CREDITS.md) for original sources. The existing local image collection is used throughout the site; no external media is required to experience the gallery.
