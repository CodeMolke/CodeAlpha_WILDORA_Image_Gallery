# Asset register — WILDORA X

## Original generated artwork

Generated with the built-in ChatGPT Image Generation tool during this project. The files are local, original project artwork; they are labelled as generated environments rather than documentary photographs. PNG masters are retained. WebP files are optimized runtime derivatives; transparency is preserved in the foliage layer.

| Asset                                 | Local master                               | Runtime use                                                   |
| ------------------------------------- | ------------------------------------------ | ------------------------------------------------------------- |
| Moonlit rainforest with black panther | `assets/cinematics/awakening-original.png` | Homepage, rainforest realm and optional film poster; WebP previews |
| Frozen environmental landscape        | `assets/environments/frozen-original.png`  | Frozen Kingdom; 640px/1280px WebP previews                    |
| Transparent foreground vegetation     | `assets/textures/foreground-original.png`  | Layered homepage foreground; `foreground.webp`                |
| Social preview                        | `assets/branding/social-preview.jpg`       | 1200 × 630 crop of original generated rainforest art          |
| Repository cover                      | `assets/branding/repository-cover.jpg`     | 1280 × 640 crop of original generated rainforest art          |
| Panther-inspired symbol               | `assets/branding/panther-mark.svg`         | Original code-drawn vector favicon and brand mark             |

The generated panther is a melanistic-leopard-inspired artistic subject, not a photographed sighting or a species-identification result. The frozen artwork depicts an imagined environment with no asserted coordinates or animals. Vegetation is a decorative generated overlay, not a botanical identification.

## Exact generation prompts

### Rainforest / panther plate

> Use case: photorealistic-natural. Asset type: original widescreen cinematic website environment and intro key art for WILDORA X — The Untamed Realm. Generate a single ultra-realistic cinematic 16:9 rainforest plate at the highest practical quality. Ground-level camera, dense ancient tropical forest, wet roots and dark glossy broad leaves in foreground, deep layered mist, shafts of pale moonlight from upper right. A single anatomically realistic melanistic leopard (black panther), entire head and shoulders clearly visible in the right third, standing still among vegetation, looking calmly toward camera with subtle amber eyes; believable black fur with extremely faint rosettes, natural whiskers, correct feline anatomy. Dark negative space in left half for live website typography, but retain soft forest detail. Obsidian #050806, deep forest #0C1A12, restrained ancient gold highlights. Premium nature documentary realism, mysterious and quiet, natural exposure and film texture. No typography, no logos, no watermark, no UI, no collage, no split panels. This is a still environment plate, not a running animation.

### Frozen environment

> Use case: photorealistic-natural. Asset type: original 16:9 widescreen environmental plate for WILDORA X, The Frozen Kingdom. Vast remote polar landscape at blue hour, sculptural ice formations and wind-carved snow, distant glacial mountains, delicate spindrift, atmospheric layers, cold soft silver-blue light with a very restrained hint of warm gold on the horizon. A low observational camera, cinematic nature documentary realism, exceptional natural detail. No animals, no people, no buildings, no invented geographic labels. Designed as environmental artwork for a wildlife website; keep central-left negative space for live editorial text. Obsidian shadows, ivory snow, steel blue. No typography, logo, watermark, UI, collage or split panels. High practical quality and natural exposure.

### Transparent foreground

> Use case: photorealistic-natural. Asset type: transparent foreground vegetation overlay for WILDORA X cinematic rainforest website. One single widescreen 16:9 composition, with realistic dark tropical fern fronds and a few broad glossy jungle leaves confined to the lower corners and lower edge, subtly backlit by soft moonlight. The central 80 percent and upper 75 percent must be empty transparent space, no backdrop. Naturally irregular leaf edges, believable botanical structure, dewy dark forest-green leaves with restrained pale rim light. No animals, no text, no logos, no border, no floor, no rectangular background. Genuine transparent alpha background required, premium photographic realism.

## Documentary photography

The original eight JPEG photographs and their existing responsive WebP previews remain under `assets/` so existing links stay valid. See [PHOTO_CREDITS.md](PHOTO_CREDITS.md). They remain distinct from generated environmental art. No extra polar wildlife or zebra photograph is implied.

`assets/thumbnails/` contains small local filmstrip previews. `assets/gallery/` and `assets/animals/` are reserved for future additions; existing public photograph paths are deliberately retained.

## Animated panther / video limitation

No video-generation tool is exposed in this execution environment. No rigged run-and-leap animal binary or actual panther film is bundled. The real-video controller is implemented, but the default manifest is empty: visitors enter the homepage directly and no still photograph is presented as a running animal. See [CINEMATIC_BRIEF.md](CINEMATIC_BRIEF.md) for the exact requested film and activation steps.

Research found a [CC Attribution listing by kenchoo](https://sketchfab.com/3d-models/black-panther-7fca11c89cca4362a525c891a8345112) describing a simple black-panther animation. The listing's downloadable binary and its run/leap clips could not be retrieved and verified in this execution environment; the page could not be opened by the browsing tool. It is not bundled, linked as a runtime dependency, or represented as an available asset. This is a candidate for a future licensed production asset, not a claim that all required animation clips exist.

A supplied production cinematic should provide a locally redistributable GLB/GLTF with verified rig, textures and compatible idle/run/leap clips, or an original 8–10 second rendered MP4/WebM film with matching art direction. Preserve skip/replay/session, image-loading failure handling, muted default and reduced-motion paths. No placeholder model/video URL is shipped.

## Procedural assets

Firefly-like points, snow, dust and ocean particles are generated with Canvas 2D. Fog and water-light overlays are CSS. Optional wind/ocean/forest ambience is synthesized with Web Audio; it is not a field recording. There are no third-party sound files or claimed species calls. Reserved model/audio/particle folders document this distinction.

## Hosting notes

All referenced runtime assets are local. Runtime previews are compressed; the largest generated masters are retained for editing and source provenance, not used as the preferred browser source. Local build/test caches and `node_modules` are ignored by Git. No paid assets or guessed download URLs are used.

## Beyond the Untamed additions

| Asset | Local master | Use |
| --- | --- | --- |
| Golden savanna | `assets/environments/savanna-original.png` | Worlds, expedition and Animal Portal; 640px/1280px WebP |
| Mountain/cloud environment | `assets/environments/mountain-original.png` | Worlds, expedition and mountain Animal Portal; WebP |
| Ocean/light-ray environment | `assets/environments/ocean-original.png` | Worlds, expedition and marine Animal Portal; WebP |
| Running-pose reference | `assets/cinematics/run-reference.png` | Preproduction still in CINEMATIC_BRIEF.md; not video |
| Leap-pose reference | `assets/cinematics/leap-reference.png` | Preproduction still in CINEMATIC_BRIEF.md; not video |

These five assets were created with the built-in image-generation tool. The motion-reference stills used the existing rainforest/panther artwork as a visual reference. Exact prompts are in [ASSET_GENERATION.md](ASSET_GENERATION.md). Environment artwork contains no claimed capture location. The newly generated savanna, mountain and ocean plates contain no animals, so they do not introduce unsupported wildlife identifications.

The synthetic WebM generated by the automated tests is a small encoded test pattern, not a panther movie. It stays under the ignored `.formatter-cache/test-artifacts/` directory and is excluded from Vercel. The development-only FFmpeg package does not generate animal motion or ship in the browser.