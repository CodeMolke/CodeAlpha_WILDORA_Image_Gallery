# WILDORA X — The Untamed Realm

![Original WILDORA X rainforest key art](assets/branding/repository-cover.jpg)

An atmospheric wildlife exhibition by **Shubham Molke**. Enter five environmental realms, explore eight credited wildlife photographs, inspect real image detail through the **Field Lens**, and learn from a sourced natural-history guide.

Built with HTML, CSS, native JavaScript modules, Canvas 2D and browser animation APIs. No backend, API key, remote font or runtime framework is required. The original CodeAlpha image-gallery requirements remain intact.

## Run

Open the folder in VS Code and use **Live Server**, then open `index.html` through its localhost address. Any ordinary static HTTP server also works. Use HTTP rather than double-clicking the file: browser security restrictions can prevent ES modules from loading under `file://`.

No dependency installation or build is needed to view the site. Node.js and the optional development dependency are only needed for the browser tests.

## The experience

### The Awakening

The opening uses original generated rainforest-and-panther artwork, transparent foreground vegetation, layered fog, adaptive firefly-like particles, typography cuts and a dissolve into the homepage. It runs for about nine seconds after assets are ready on capable desktops, with a shorter mobile/data-saving version. Loading progress counts the actual completion of the two requested intro-artwork and foreground image loads, not elapsed time or all gallery assets.

Skip the opening at any time, close it with Escape, or replay it in Our Story. It plays once per tab session; section deep links bypass it. Reduced-motion visitors receive a short static welcome. Failed or stalled image loads return visitors to the collection. Sound is off by default and stops when the opening ends or the tab becomes hidden.

**Scope:** this is an original still-art cinematic composition. It is not a rendered panther film, rigged animal animation, or a physically simulated rainforest. There is no fake running/leaping image animation. An anatomically animated chase, paw impacts, leap, animal silhouette wipe and motion-blurred fur require a verified animated asset or original video that is not bundled. See [ASSETS.md](ASSETS.md) for generated artwork, exact prompts, model research and the explicit fallback.

### Five worlds

- **The Savanna:** the local elephant photograph, warm dust-like particles and an open-grassland identity.
- **The Rainforest:** original generated panther key art, mist and warm firefly-like particles.
- **The Frozen Kingdom:** original generated polar environmental artwork and drifting snow. No polar animal is invented or added to the photographic collection.
- **The Sky Realm:** the original bird-of-prey photograph above snowy mountains and cooler atmospheric particles.
- **The Abyss:** an ocean-inspired realm using the local sea-turtle photograph. The turtle is not described as a deep-sea species.

World buttons change the image, palette, atmospheric particle treatment, contextual copy and optional sound setting. Where photographs exist, “Explore this habitat” applies a real habitat filter. The overview is an environmental atlas, not a map of capture coordinates.

### Five collection modes

| Mode        | Behaviour                                                                              |
| ----------- | -------------------------------------------------------------------------------------- |
| Editorial   | Asymmetrical photography grid with source attribution                                  |
| Immersive   | Large, contained photographs in a cinematic vertical exhibition                        |
| Expedition  | Travels to the four-chapter scroll-driven field journal                                |
| Wild Vision | Observation framing, focus effects and species labels                                  |
| Spatial     | Horizontal CSS 3D exhibition with adjustable depth, arrow controls and swipe scrolling |

Spatial mode uses actual CSS perspective transforms, not WebGL or a rigged animal scene. Reduced motion produces a usable flat exhibition. The same photographs, favourites and viewer work across modes.

### Field Lens

The lens magnifies the actual original photograph under the pointer; it is not a decorative reticle. Background scale and position account for the displayed image's cover/contain fit and focal position. Change magnification from 1.5× to 4×.

On desktop, move the pointer over a photograph. With keyboard focus on the photograph, use arrow keys to move the inspection point and Enter to open the viewer. On touch devices, the first tap inspects the image; drag to move the lens, then tap again to open the photograph. Disable the lens to restore normal one-tap viewing. While enabled, dragging inside the photograph controls the lens; scroll from outside the frame.

### Discovery and the field guide

- Category filters, including overlapping groups such as Marine life and Reptiles.
- Habitat and species-range continent filters, search, reset and empty states.
- Saved and recently viewed collections, stored locally when browser storage is available.
- “Surprise me” selects from the current matching collection.
- Related-photo recommendations rank local photographs by category and habitat; no AI-identification service is used.
- Eight field-guide records with common/scientific labels, carefully scoped facts, source links and verification notes.

Geographic filters refer to broad biological ranges, not the location where a photograph was taken. The bird of prey has no inferred species or continent. Sea-turtle records stay at group level; the toucan stays at family level. Elephant conservation categories are explicitly separated by species rather than assigned to an unverified photograph. See [FIELD_GUIDE_SOURCES.md](FIELD_GUIDE_SOURCES.md).

### Photography theatre

| Action          | Control                                                                |
| --------------- | ---------------------------------------------------------------------- |
| Previous / next | Arrow buttons, arrow keys, or horizontal swipe at normal zoom          |
| Close           | Close button or Escape                                                 |
| Zoom            | Tap/click the image, `Z`, zoom button, mouse wheel or two-finger pinch |
| Pan             | Drag while zoomed                                                      |
| Fullscreen      | `F` or fullscreen button, where supported                              |
| Save            | Heart button; collections are available in the header and filters      |
| Download        | Download arrow saves the original JPEG                                 |

The viewer contains the original image without cropping at 1×. Zoom is bounded between 1× and 4×; navigation resets it. Pinching does not also trigger a swipe. Native dialog focus management and focus restoration keep navigation usable by keyboard. Desktop image expansion uses measured image bounds where animation is supported.

### Sound

Two opt-in sound controls are provided: an intro chord and a page-level ambient console near the footer, with mute and volume controls. The ambient console synthesizes filtered noise locally and changes its filter with the chosen world. It is an abstract environmental soundscape, not a field recording or a claim of specific wildlife calls. No third-party audio is downloaded. Audio closes when the tab is hidden and is never automatically re-enabled.

## Engineering and accessibility

- Native controls, semantic sections, visible focus rings, icon-button labels, a skip link and live result/save messages.
- Reduced-motion handling for the intro, parallax, particles, reveal effects and experimental spatial transforms.
- CSS/Web Animations for transitions; requestAnimationFrame for bounded pointer/scroll work and particles.
- Canvas resolution capped at 1.5× device pixel ratio, or 1× in light quality. Particle counts are 42 on normal desktops, 18 on phones, and 10 in light quality.
- Data-saving connections and devices reporting four or fewer logical processors get lighter effects. Fine-pointer hover effects do not run on touch.
- Canvas rendering pauses outside the viewport or in hidden tabs. Observers, event listeners, audio and animation frames are cleaned up when leaving the page. Back/forward-cache restores preserve their existing state.
- No WebGL context is created, so no WebGL driver, context-recovery path or downloaded 3D runtime is required. Canvas failure falls back to the static environment and functional gallery.
- Responsive WebP previews and alpha-preserving foreground art; JPEG originals remain for the viewer and downloads. Gallery images use lazy loading and asynchronous decoding.
- Direct links to all original photographs remain available without JavaScript. Interactive modes and modules require JavaScript and a static HTTP origin.

The rendering is intentionally lightweight, but no measured 60 FPS guarantee or universal device certification is claimed.

## Source structure

```text
index.html                 Semantic sections, controls, intro and viewer
style.css                  Core responsive gallery and theatre styles
realm.css                  Worlds, discovery, lens and new gallery modes
photos.js                  Original eight-photo catalogue and attribution
script.js                  Core gallery state, gestures, intro and public UI boundary
scripts/realm.js           Mounts optional realm modules with cleanup
scripts/discovery.js       Filters, modes, records, recents and recommendations
scripts/field-lens.js      Actual magnification and pointer/touch/keyboard input
scripts/environment.js     World switching, adaptive particles and opt-in audio
scripts/utils.js           Shared listener, quality and storage helpers
data/field-guide.js        Curated facts, scope notes and source URLs
assets/                    Original photography and generated artwork
ASSETS.md                  Asset inventory, generation prompts and limitations
PHOTO_CREDITS.md           Photographer credits and original sources
FIELD_GUIDE_SOURCES.md     Natural-history source notes
tests/browser.cjs          Browser-based interaction and fallback checks
```

Formatting is kept in the source; no Prettier configuration file is included.

## Development checks

Requires a current Node.js version supported by Playwright.

```sh
npm ci
npx playwright install chromium
npm run check
npm test
```

On Windows, the tests automatically use an installed Chrome or Edge when available. Set `WILDORA_BROWSER` to a browser executable to override detection. Otherwise they use Playwright's Chromium. The test starts its own temporary localhost server, writes screenshots and a JSON report under the ignored `.formatter-cache/test-artifacts/`, and closes its browser/server at completion.

See [TESTING.md](TESTING.md) for actual results and remaining manual checks. Browser emulation is not a substitute for physical iPhone/Safari or Android testing.

## Deploy

**Vercel:** import the GitHub repository. Choose **Other** as the framework preset and the directory containing `index.html` as the root. No build command or environment variables are needed; serve the root directory. Development dependencies are optional for hosting. Pushes to the connected production branch deploy automatically.

**GitHub Pages:** publish `main` and `/ (root)` when `index.html` is at the repository root. All runtime paths are relative, including JavaScript imports, so repository subpaths work.

After deployment, replace the relative `og:image` value with the site's absolute public URL if required by the social platform. `assets/branding/social-preview.jpg` is 1200 × 630; `repository-cover.jpg` is 1280 × 640. The custom SVG favicon is included.

```sh
git add .
git commit -m "Build Wildora X immersive wildlife realm"
git push
```

Suggested GitHub repository description:

> WILDORA X — An immersive wildlife exhibition with original generated environments, a real Field Lens, five gallery modes and sourced species records. HTML, CSS and JavaScript.

## Credits

Original project by Shubham Molke for the CodeAlpha Frontend Development Internship. All eight photographs retain their photographers' attribution. Generated environmental artwork is labelled separately and does not imply a real wildlife sighting. See [PHOTO_CREDITS.md](PHOTO_CREDITS.md) and [ASSETS.md](ASSETS.md).
