# The Panther Awakening — production asset brief

## What is still required

The website's real video player is implemented in `scripts/cinematic.js`. **The actual running-panther movie is not supplied.** No video-generation capability is exposed in this execution environment. Image generation created reference stills and environments only; those images are never used to impersonate moving animal footage.

Supply an original or appropriately licensed continuous **9-second** film, preferably these local files:

- `assets/cinematics/panther-awakening.mp4` — 16:9 master, H.264 video, web-compatible pixel format, fast-start metadata.
- `assets/cinematics/panther-awakening.webm` — optional VP9/VP8 alternative.
- `assets/cinematics/panther-awakening-mobile.mp4` — optional portrait-safe reframing, with the animal's body/face kept inside the central mobile crop.

These are requested delivery filenames, **not existing files or active URLs**. The default manifest contains empty source arrays, so the shipped website does not make broken requests for them. Until a verified video is added, visitors enter the homepage directly and the replay control stays hidden.

## Visual references

The references below are original generated still images. They illustrate art direction and pose, not an animation sequence or verified animal biomechanics.

### Environment and animal appearance

![Original generated rainforest continuity reference](assets/cinematics/awakening-original.png)

### Sprint keyframe

![Generated running-pose reference still, not a video](assets/cinematics/run-reference.png)

### Leap keyframe

![Generated leap-pose reference still, not a video](assets/cinematics/leap-reference.png)

## Exact moving-video request

> Produce one uninterrupted, photorealistic 9-second 16:9 cinematic shot of the same realistic melanistic leopard from the supplied appearance reference, running directly toward a low ground-level camera through the same moonlit rainforest. Keep the animal's appearance, black fur with faint rosettes, amber eyes, forest layout and lighting continuous. From 0–2 seconds the animal is visible at middle distance and immediately begins a natural run. From 2–5 seconds show multiple complete, anatomically believable running cycles: accurate paw contacts, shoulder and spine motion, muscular body movement, tail balance and acceleration. The camera tracks backward as the animal closes the distance; the panther must remain clearly visible. From 5–7 seconds approach very close with detailed fur, eyes and whiskers while the run continues. From 7–8 seconds show a short powerful forward leap, natural front-paw extension and a brief slow-motion accent. Let the animal pass extremely close enough to occlude the lens naturally. From 8–9 seconds finish in a natural dark occlusion suitable for the website's separate claw-cut wordmark reveal. Use believable shadows, displaced wet leaves, subtle dust and droplets, moonlight, mist, shallow depth of field and restrained motion blur. No jump cuts, duplicate limbs, morphing anatomy, cartoon styling, sliding still-image movement, text, logos, watermark or embedded title. Keep an alternate mobile-safe central framing. Deliver the actual moving video and verify repeated running cycles before acceptance. Audio, if supplied, must be original or licensed and synchronized to real paw contacts, not invented over static reference art.

The website draws the claw cuts and wordmark itself. Do not burn typography into the movie. A final natural dark occlusion avoids a bright flash when the HTML logo overlay appears.

## Encoding target

Use a high-resolution source for production. A practical web delivery is 1920 × 1080 with a separately optimized mobile export. Match frame rate throughout. Preserve sufficient fur and shadow detail; tune bitrate against the real footage rather than asserting one universal value.

The development-only FFmpeg package exists to encode a synthetic browser-test fixture. It does not generate a panther movie and is not a website runtime dependency. An illustrative export command for an actual supplied master is:

```sh
ffmpeg -i supplied-master.mov -c:v libx264 -crf 22 -preset slow -pix_fmt yuv420p -movflags +faststart -an assets/cinematics/panther-awakening.mp4
```

`supplied-master.mov` is a requested input, not a file distributed in this repository. If using audio, export an appropriately licensed AAC track and keep the player muted by default. Check the final encode on target devices.

## Activate only after adding real files

Edit `data/cinematic.json` to list files that actually exist. Example after delivering the movie:

```json
{
  "title": "The Panther Awakening",
  "version": "panther-film-1",
  "poster": "assets/cinematics/awakening-1280.webp",
  "desktop": [
    { "src": "assets/cinematics/panther-awakening.webm", "type": "video/webm" },
    { "src": "assets/cinematics/panther-awakening.mp4", "type": "video/mp4" }
  ],
  "mobile": [
    { "src": "assets/cinematics/panther-awakening-mobile.mp4", "type": "video/mp4" }
  ],
  "logoAt": 8
}
```

Include only available encodes. An empty `mobile` array uses the desktop sources. Bump `version` when replacing the film so session playback can distinguish a new production asset. `logoAt` is the actual playback time in seconds when the dark claw-cut reveal starts.

Verify: silent autoplay, playsinline framing, no cuts or white flash, pause/resume, mute and volume, buffering progress, automatic end transition, skip during loading and playback, replay, session persistence, portrait framing, reduced-motion opt-in, unavailable codecs, failed sources and a slow or stalled connection. The moving animal's visual quality must be reviewed using the real film; a synthetic player test does not certify it.
