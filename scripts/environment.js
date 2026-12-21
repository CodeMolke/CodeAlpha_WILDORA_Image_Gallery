import { listen, reducedMotion, lowQuality } from "./utils.js";

const worlds = {
  savanna: {
    title: "Under an<br /><em>open sky.</em>",
    label: "01 / THE SAVANNA",
    description: "Warm light, open grasslands and the quiet company of giants.",
    image: "assets/environments/savanna-1280.webp",
    alt: "Generated golden savanna environment with a distant acacia tree",
    credit: "ORIGINAL GENERATED ENVIRONMENT / NO CLAIMED LOCATION",
    habitat: "Grassland",
  },
  rainforest: {
    title: "Where the<br /><em>forest breathes.</em>",
    label: "02 / THE RAINFOREST",
    description:
      "Follow the green into a world of secret lives and quiet encounters.",
    image: "assets/cinematics/awakening-1280.webp",
    alt: "Generated rainforest environment with a black panther",
    credit: "ORIGINAL GENERATED ENVIRONMENT / WILDORA X",
    habitat: "Rainforest",
  },
  frozen: {
    title: "The art of<br /><em>stillness.</em>",
    label: "03 / THE FROZEN KINGDOM",
    description:
      "An original imagined polar landscape. This collection has no verified polar-wildlife photographs; the realm is an environmental study.",
    image: "assets/environments/frozen-1280.webp",
    alt: "Generated polar landscape with ice formations, distant mountains and windblown snow",
    credit: "ORIGINAL GENERATED ENVIRONMENT / NO CLAIMED LOCATION",
    habitat: null,
  },
  sky: {
    title: "A different<br /><em>kind of freedom.</em>",
    label: "04 / THE SKY REALM",
    description:
      "Above the ridgelines, the world opens into a different dimension.",
    image: "assets/environments/mountain-1280.webp",
    alt: "Generated snow-covered mountain peaks above layered clouds",
    credit: "ORIGINAL GENERATED ENVIRONMENT / NO CLAIMED LOCATION",
    habitat: "Mountain",
  },
  abyss: {
    title: "Listen to<br /><em>the blue.</em>",
    label: "05 / THE ABYSS",
    description:
      "An ocean-inspired realm. The featured sea turtle is not presented as a deep-sea species.",
    image: "assets/environments/ocean-1280.webp",
    alt: "Generated underwater environment with blue light shafts and distant rocks",
    credit: "ORIGINAL GENERATED ENVIRONMENT / NO CLAIMED LOCATION",
    habitat: "Ocean",
  },
};

export function mountEnvironments(discovery, signal) {
  let world = "rainforest";
  let request = 0;
  const windowElement = document.querySelector(".world-window");
  const art = document.getElementById("world-art");
  document.querySelectorAll("[data-world]").forEach((button) => {
    if (button.tagName !== "BUTTON") return;
    listen(
      button,
      "click",
      async () => {
        const id = button.dataset.world;
        const item = worlds[id];
        const version = ++request;
        const preload = new Image();
        preload.src = item.image;
        try {
          await preload.decode();
        } catch {
          document.getElementById("world-description").textContent =
            "This environment could not load. Choose another realm.";
          return;
        }
        if (version !== request || signal.aborted) return;
        world = id;
        windowElement.dataset.world = id;
        art.src = item.image;
        art.alt = item.alt;
        if (!reducedMotion())
          art.animate(
            [
              { opacity: 0.15, transform: "scale(1.02)" },
              { opacity: 1, transform: "scale(1)" },
            ],
            { duration: 1100, easing: "ease-out" },
          );
        document.getElementById("world-label").textContent = item.label;
        document.getElementById("world-title").innerHTML = item.title;
        document.getElementById("world-description").textContent =
          item.description;
        document.getElementById("world-art-credit").textContent = item.credit;
        document.getElementById("world-explore").hidden = !item.habitat;
        document
          .querySelectorAll("button[data-world]")
          .forEach((node) =>
            node.setAttribute("aria-pressed", String(node === button)),
          );
        document.dispatchEvent(
          new CustomEvent("wildora:environment", { detail: { world: id } }),
        );
      },
      signal,
    );
  });
  listen(
    document.getElementById("world-explore"),
    "click",
    () => {
      if (worlds[world].habitat) discovery.filterHabitat(worlds[world].habitat);
    },
    signal,
  );

  // Native canvas atmosphere: limited particles, capped resolution, no WebGL dependency.
  const targets = [
    document.getElementById("home"),
    windowElement,
    document.querySelector(".expedition-stage"),
    document.getElementById("lightbox"),
  ];
  const cleanups = targets.map((target) => {
    const canvas = document.createElement("canvas");
    canvas.className = "environment-canvas";
    canvas.setAttribute("aria-hidden", "true");
    target.append(canvas);
    const context = canvas.getContext("2d", { alpha: true });
    if (
      !context ||
      !("IntersectionObserver" in window) ||
      !("ResizeObserver" in window)
    ) {
      canvas.remove();
      return () => {};
    }
    let width = 0,
      height = 0,
      frame = 0,
      lastTime = 0;
    let visible = false;
    let particles = [];
    const resize = () => {
      width = target.clientWidth;
      height = target.clientHeight;
      const ultra = document.documentElement.dataset.quality === "ultra";
      const count = lowQuality() ? 10 : ultra ? 72 : 36;
      const ratio = Math.min(
        devicePixelRatio || 1,
        lowQuality() ? 1 : ultra ? 1.75 : 1.25,
      );
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.5 + Math.random() * 1.4,
        speed: 3 + Math.random() * 13,
        phase: Math.random() * Math.PI * 2,
      }));
    };
    const render = (time) => {
      frame = 0;
      if (signal.aborted || !visible || document.hidden || reducedMotion())
        return;
      const delta = Math.min((time - lastTime) / 1000 || 0.016, 0.05);
      lastTime = time;
      context.clearRect(0, 0, width, height);
      const aliases = {
        forest: "rainforest",
        mountain: "sky",
        ocean: "abyss",
        woodland: "rainforest",
      };
      const contextual = target.dataset.environment || target.dataset.habitat;
      const environment =
        target === windowElement
          ? world
          : aliases[contextual] || contextual || "rainforest";
      particles.forEach((particle) => {
        const snow = environment === "frozen";
        particle.y +=
          particle.speed *
          delta *
          (snow ? 2 : environment === "abyss" ? -1 : -0.25);
        particle.x +=
          Math.sin(time / 3000 + particle.phase) * delta * (snow ? 18 : 5);
        if (particle.y < 0) particle.y = height;
        if (particle.y > height) particle.y = 0;
        if (particle.x < 0) particle.x = width;
        if (particle.x > width) particle.x = 0;
        const alpha =
          environment === "rainforest"
            ? 0.12 + (Math.sin(time / 1600 + particle.phase) + 1) * 0.15
            : 0.22;
        context.fillStyle =
          snow || environment === "sky"
            ? `rgba(225,236,241,${alpha})`
            : environment === "abyss"
              ? `rgba(167,219,225,${alpha})`
              : `rgba(195,166,107,${alpha})`;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      });
      frame = requestAnimationFrame(render);
    };
    const wake = () => {
      if (!frame && visible && !document.hidden && !reducedMotion()) {
        lastTime = performance.now();
        frame = requestAnimationFrame(render);
      }
      if (reducedMotion()) context.clearRect(0, 0, width, height);
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      wake();
    });
    observer.observe(target);
    const resizeObserver = new ResizeObserver(() => {
      resize();
      wake();
    });
    resizeObserver.observe(target);
    listen(document, "visibilitychange", wake, signal);
    listen(document, "wildora:motion", wake, signal);
    listen(
      document,
      "wildora:quality",
      () => {
        resize();
        wake();
      },
      signal,
    );
    listen(
      matchMedia("(prefers-reduced-motion: reduce)"),
      "change",
      wake,
      signal,
    );
    resize();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      canvas.remove();
    };
  });
  document
    .querySelectorAll("[data-open-frozen]")
    .forEach((link) =>
      listen(
        link,
        "click",
        () => document.querySelector('button[data-world="frozen"]').click(),
        signal,
      ),
    );
  listen(
    signal,
    "abort",
    () => cleanups.forEach((cleanup) => cleanup()),
    undefined,
    { once: true },
  );
}

export function mountSound(signal) {
  const toggle = document.getElementById("ambient-toggle");
  const volume = document.getElementById("ambient-volume");
  const label = document.getElementById("ambient-label");
  let audio = null,
    gain = null,
    filter = null,
    source = null;
  let world = "rainforest";
  const settings = {
    rainforest: 650,
    savanna: 900,
    frozen: 280,
    sky: 360,
    abyss: 150,
  };
  function stop() {
    if (audio) audio.close().catch(() => {});
    audio = gain = filter = source = null;
    toggle.textContent = "Sound off";
    toggle.setAttribute("aria-pressed", "false");
  }
  function tune() {
    label.textContent = `Synthesized ${world === "abyss" ? "ocean" : world === "rainforest" ? "forest" : "wind"} ambience`;
    if (filter && audio)
      filter.frequency.setTargetAtTime(settings[world], audio.currentTime, 0.8);
  }
  listen(
    toggle,
    "click",
    async () => {
      if (audio) {
        stop();
        return;
      }
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        label.textContent = "Audio is unavailable in this browser.";
        return;
      }
      try {
        const context = new AudioContextClass();
        audio = context;
        const buffer = context.createBuffer(
          1,
          context.sampleRate * 3,
          context.sampleRate,
        );
        const channel = buffer.getChannelData(0);
        let last = 0;
        for (let index = 0; index < channel.length; index++) {
          last = (last + (Math.random() * 2 - 1) * 0.02) / 1.02;
          channel[index] = last * 3.5;
        }
        source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        filter = context.createBiquadFilter();
        filter.type = "lowpass";
        gain = context.createGain();
        gain.gain.value = (Number(volume.value) / 100) * 0.12;
        source.connect(filter).connect(gain).connect(context.destination);
        tune();
        source.start();
        await context.resume();
        if (audio !== context) return;
        toggle.textContent = "Sound on";
        toggle.setAttribute("aria-pressed", "true");
      } catch {
        stop();
        label.textContent = "Audio could not start.";
      }
    },
    signal,
  );
  listen(
    volume,
    "input",
    () => {
      if (gain && audio)
        gain.gain.setTargetAtTime(
          (Number(volume.value) / 100) * 0.12,
          audio.currentTime,
          0.1,
        );
    },
    signal,
  );
  listen(
    document,
    "wildora:environment",
    (event) => {
      world = event.detail.world;
      tune();
    },
    signal,
  );
  listen(
    document,
    "visibilitychange",
    () => {
      if (document.hidden) stop();
    },
    signal,
  );
  listen(signal, "abort", stop, undefined, { once: true });
}
