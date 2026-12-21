# WILDORA X — Beyond the Untamed

![Original generated rainforest key art](assets/branding/repository-cover.jpg)

A wildlife exhibition by **Shubham Molke**, combining eight credited photographs, five original environmental realms, a real photographic **Wild Lens**, a sourced Field Journal and an immersive Animal Portal. Created from the CodeAlpha image-gallery project using HTML, CSS and modular JavaScript.

## Opening film: current delivery status

**The actual running-panther film is not included.** Video generation is not available in this execution environment. The website does not imitate a running animal with a still photograph, delay visitors behind a generic welcome animation, or request a guessed video URL.

A complete real-video player is implemented. The default `data/cinematic.json` has empty source arrays, so visitors enter the homepage directly. Adding an original or licensed MP4/WebM enables the fullscreen opening and replay option. See [CINEMATIC_BRIEF.md](CINEMATIC_BRIEF.md) for the exact nine-second production brief, local filenames, original run/leap reference stills, encode guidance and activation instructions.

Implemented movie behaviour includes muted autoplay, playsinline, pause/resume, mute/volume, real buffering and playback progress, claw-cut logo reveal, smooth end transition, skip, replay, session playback, mobile sources, reduced-motion opt-in and media-error/timeout handling. Video-element behaviour was tested with an encoded synthetic clip, **not a panther movie**.

## Run locally

Use VS Code **Live Server** or any static HTTP server, and open `index.html` through its localhost URL. Native modules require an HTTP origin; double-clicking `index.html` under `file://` can block optional modules.

There is no runtime installation, API key, backend or build step. Node.js dependencies are for development checks only.

## What changed

- A fullscreen rainforest hero with **NATURE / HAS NO / MASTER.**, the requested subtitle, Begin Expedition and Explore Collection actions.
- A native fullscreen menu with Home, Expedition, Wildlife, Habitats, Field Journal, Collections and About; active-section hints, keyboard focus and mobile navigation.
- Five original environmental realms: Kingdom of the Savanna, Shadows of the Rainforest, Frozen Frontier, Above the Clouds and Silent Abyss.
- A five-phase pinned expedition in the order **Rainforest → Savanna → Mountains → Arctic → Ocean**, with crossfades, atmosphere changes and restrained scroll depth. The Arctic remains an environmental study without invented polar-wildlife photographs.
- Five practical collection modes: Editorial, Immersive, Spatial, Expedition and Contact Sheet. Wild Vision remains an optional observation switch.
- Functional Wild Lens magnification, Animal Portal, sourced Field Journal, habitat/category/range filters, search, favourites, recents, Surprise Me and related-photo recommendations.
- User-selectable **Automatic / Ultra / Balanced / Lite** quality and an ambient-motion pause preference.
- Vercel static configuration that skips dependency installation/build and preserves direct local asset paths.

## Collection modes

| Mode | Use |
| --- | --- |
| Editorial | Asymmetrical photography-first grid |
| Immersive | Large, contained photographs in a cinematic vertical exhibition |
| Spatial | CSS perspective exhibition with depth and arrow/swipe controls |
| Expedition | Scroll-driven five-environment journey |
| Contact Sheet | Compact professional grid for quick browsing |

The modes share the same eight photographs, filters, favourites and theatre. Images remain the visual focus; generated landscapes are separately labelled as artwork.

## Wild Lens

Enable Wild Lens in the collection controls. It magnifies actual pixels from the original photograph and accounts for cover/contain fit and the photograph's focal position. Magnification is adjustable from 1.5× to 4×.

- Mouse: move over the photograph; click to open the theatre.
- Keyboard: focus the photograph and use arrow keys to move the lens; Enter opens the image.
- Touch: first tap inspects, drag moves the lens, and a second tap opens the image. Scroll outside the frame while the lens is enabled, or disable it for normal one-tap browsing.

## Animal Portal and Field Journal

Choose an animal in the Field Journal and select **Enter Animal Portal**, or use the diamond button in the theatre. The original photograph expands into a fullscreen-style habitat interpretation with matching environmental artwork, bounded particles and sourced reference notes. The environment does not claim to show the photograph's capture location.

The Field Journal includes common/scientific labels, habitat, broad range and carefully scoped natural-history information. Unknown species remain unknown: the bird-of-prey record has no guessed continent or conservation category; toucan/sea-turtle notes remain family/group level; elephant conservation categories distinguish the two species. See [FIELD_GUIDE_SOURCES.md](FIELD_GUIDE_SOURCES.md).

## Discovery

Search names, captions, habitats and field labels. Combine category, habitat, species-range continent and collection filters. Continent filters describe broad biological ranges, **not capture coordinates**. Empty states and Reset restore a useful path into the collection.

Favourites and recently viewed IDs are stored locally when browser storage is available. Surprise Me selects from the current matching results. Related-photo suggestions use category/habitat similarity from local data; there is no automatic AI identification or external recommendation service.

## Theatre controls

| Action | Control |
| --- | --- |
| Previous / next | Arrow buttons, arrow keys or swipe at 1× |
| Close | Close button or Escape |
| Zoom | Tap/click image, `Z`, zoom button, mouse wheel or pinch |
| Pan | Drag while zoomed |
| Fullscreen | `F` or fullscreen button where supported |
| Save | Heart button |
| Download | Original JPEG download arrow |
| Animal Portal | Diamond button or Field Journal action |

Zoom is bounded between 1× and 4× and resets on navigation. Pinching does not also swipe. The viewer keeps original aspect ratio at 1×, retains photographer attribution, shows a filmstrip and returns keyboard focus to the opening control.

## Motion, quality and sound

The menu exposes quality and ambient-motion controls. Automatic uses Lite on phones/data-saving or lower-capability devices and Balanced elsewhere. Ultra is an explicit user choice. No GPU fingerprint or WebGL renderer is requested.

| Quality | Particles per active surface | DPR cap |
| --- | --- | --- |
| Ultra | 72 | 1.75 |
| Balanced | 36 | 1.25 |
| Lite | 10 | 1 |

Reduced-motion preferences override automatic movement. Offscreen/hidden canvases stop drawing; state and audio clean up on exit. CSS/Canvas effects enhance a gallery that remains functional without them. No measured 60 FPS guarantee is claimed.

The optional footer audio console synthesizes abstract forest/wind/ocean ambience locally. It is muted until a user enables it and includes a volume slider. It is not a field recording, identified wildlife call or fabricated panther footstep track. A supplied movie can carry its own original/licensed sound, still muted by default.

## Assets and architecture

All required runtime images are local. Responsive WebP previews and small filmstrip thumbnails reduce transfers; documentary JPEG originals remain available for viewing and download. New savanna, mountain and ocean artwork is integrated into worlds, expedition and portals. Generated run/leap keyframes are preproduction references only.

- [ASSETS.md](ASSETS.md): inventory, generated/photographic distinction and limitations.
- [ASSET_GENERATION.md](ASSET_GENERATION.md): exact new built-in image-generation prompts.
- [PHOTO_CREDITS.md](PHOTO_CREDITS.md): original photographer sources.
- [ARCHITECTURE.md](ARCHITECTURE.md): modules, state/events, lifecycles and rendering budget.
- [CINEMATIC_BRIEF.md](CINEMATIC_BRIEF.md): requested actual movie, source manifest and integration.
- [TESTING.md](TESTING.md): honest browser results and remaining manual checks.

Core sources are `index.html`, `style.css`, `realm.css`, `beyond.css`, `photos.js`, `script.js`, `scripts/` and `data/`. `vercel.json` and `.vercelignore` configure static deployment. Formatting is kept directly in the source; no Prettier configuration file is included.

## Development checks

```sh
npm ci
npx playwright install chromium
npm run check
npm test
```

Tests use Playwright and a development-only FFmpeg executable to encode a small synthetic video fixture. The fixture is an animated test pattern, not animal footage. Neither dependency is loaded by the website. Installed Chrome/Edge is detected on Windows; `WILDORA_BROWSER` can override the executable. Browser tests start and stop their own localhost server and write ignored artifacts under `.formatter-cache/test-artifacts/`.

## Deploy

**Vercel:** import the GitHub repository and set Root Directory to `./`, where `index.html` lives. `vercel.json` selects Other, skips install/build and serves `.`. No environment variables are needed. Do not point Output Directory at `dist` or an old nested folder.

**GitHub Pages:** publish `main` and `/ (root)` when `index.html` is at repository root. All modules/assets use relative paths.

A failed Vercel deployment leaves the previous production version live. Check the latest deployment and Build Logs if new files such as `beyond.css`, `scripts/cinematic.js` or generated environments return 404. Production is updated only after a successful deployment, not merely by running a local server.

```sh
git add .
git commit -m "Build Beyond the Untamed experience and real video integration"
git push
```

For social platforms that require an absolute `og:image`, set it to the deployed site's full URL for `assets/branding/social-preview.jpg`.

Suggested GitHub description:

> WILDORA X — Beyond the Untamed. Five wildlife realms, Wild Lens, Animal Portal, a sourced Field Journal and a real-video-ready opening. HTML, CSS and modular JavaScript.

## Preserved requirements

HTML/CSS gallery, JavaScript navigation, next/previous controls, lightbox, hover effects, smooth transitions, responsive design and category filters remain functional. Original project by Shubham Molke for the CodeAlpha Frontend Development Internship.
