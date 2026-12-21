import { listen, reducedMotion } from "./utils.js";

// Only configured, locally supplied video is played. No still-image running effect.
export async function mountCinematic(signal) {
  const dialog = document.getElementById("intro");
  const video = document.getElementById("intro-video");
  const replay = document.getElementById("replay-intro");
  const status = document.getElementById("film-availability");
  const skip = document.getElementById("skip-intro");
  const pause = document.getElementById("intro-pause");
  const sound = document.getElementById("intro-sound");
  const volume = document.getElementById("intro-volume");
  let config = null,
    sources = [],
    closing = false,
    opener = null;
  let deadline = 0,
    fadeTimer = 0;
  let playbackRequest = 0;
  const lock = () =>
    document.body.classList.toggle(
      "modal-open",
      Boolean(document.querySelector("dialog[open]")),
    );
  const key = () => `wildora-film-${config?.version || "1"}`;
  const seen = () => {
    try {
      return sessionStorage.getItem(key()) === "yes";
    } catch {
      return false;
    }
  };
  const remember = () => {
    try {
      sessionStorage.setItem(key(), "yes");
    } catch {
      /* Optional session persistence. */
    }
  };
  function clearTimers() {
    clearTimeout(deadline);
    clearTimeout(fadeTimer);
  }
  function close(immediate = false) {
    if (!dialog.open || closing) return;
    closing = true;
    playbackRequest += 1;
    clearTimers();
    remember();
    video.pause();
    video.muted = true;
    dialog.classList.add("leaving");
    const finish = () => {
      dialog.close();
      dialog.className = "";
      video.removeAttribute("src");
      video.load();
      lock();
      closing = false;
      (opener?.isConnected
        ? opener
        : document.querySelector(".hero .cta")
      ).focus({ preventScroll: true });
    };
    if (immediate || reducedMotion()) finish();
    else fadeTimer = setTimeout(finish, 700);
  }
  function fail(message) {
    status.textContent = message;
    if (dialog.open) close(true);
  }
  function updateBuffer() {
    if (!Number.isFinite(video.duration) || !video.duration) return;
    let end = 0;
    for (let index = 0; index < video.buffered.length; index++)
      end = Math.max(end, video.buffered.end(index));
    const percent = Math.min(100, Math.round((end / video.duration) * 100));
    document.getElementById("intro-loading").value = percent;
    document.getElementById("intro-percent").textContent =
      `${percent}% buffered`;
  }
  async function play() {
    const request = ++playbackRequest;
    try {
      await video.play();
      if (request !== playbackRequest || closing) return;
      pause.textContent = "Pause";
      pause.setAttribute("aria-label", "Pause opening film");
    } catch (error) {
      if (request !== playbackRequest || closing) return;
      if (error.name === "NotAllowedError") {
        pause.textContent = "Play film";
        pause.setAttribute("aria-label", "Play opening film");
        document.getElementById("intro-status").textContent =
          "Press Play to watch, or skip to the collection.";
      } else if (!closing)
        fail("Opening film could not play. The collection remains available.");
    }
  }
  function open(isReplay = false) {
    if (
      !sources.length ||
      dialog.open ||
      document.querySelector("dialog[open]")
    )
      return;
    clearTimers();
    closing = false;
    opener = isReplay ? replay : null;
    dialog.className = "";
    video.muted = true;
    video.autoplay = !reducedMotion();
    video.volume = Number(volume.value) / 100;
    sound.textContent = "Sound off";
    sound.setAttribute("aria-pressed", "false");
    document.getElementById("intro-loading").value = 0;
    document.getElementById("intro-percent").textContent = "0% buffered";
    document.getElementById("intro-status").textContent =
      "Loading the opening film…";
    video.poster = config.poster;
    video.src = sources[0].src;
    dialog.showModal();
    lock();
    skip.focus();
    deadline = setTimeout(
      () => fail("Opening film timed out. You can continue exploring."),
      30000,
    );
    video.load();
    if (reducedMotion()) {
      pause.textContent = "Play film";
      pause.setAttribute("aria-label", "Play opening film");
      document.getElementById("intro-status").textContent =
        "Reduced motion: film paused. Play only if you choose.";
    } else play();
  }
  listen(skip, "click", () => close(), signal);
  listen(replay, "click", () => open(true), signal);
  listen(
    dialog,
    "cancel",
    (event) => {
      event.preventDefault();
      close(true);
    },
    signal,
  );
  listen(dialog, "close", lock, signal);
  listen(video, "ended", () => close(), signal);
  listen(
    video,
    "error",
    () => {
      if (closing || !dialog.open) return;
      if (sources.length > 1) {
        sources = sources.slice(1);
        video.src = sources[0].src;
        video.load();
        play();
      } else
        fail("Opening film unavailable. The collection is ready to explore.");
    },
    signal,
  );
  listen(
    video,
    "playing",
    () => {
      dialog.classList.add("video-playing");
      document.getElementById("intro-status").textContent = config.title;
      pause.textContent = "Pause";
      updateBuffer();
      clearTimeout(deadline);
      deadline = setTimeout(
        () => fail("Opening film stalled. Continue with the collection."),
        30000,
      );
    },
    signal,
  );
  listen(
    video,
    "timeupdate",
    () => {
      const progress = document.getElementById("intro-playback");
      progress.max = Number.isFinite(video.duration) ? video.duration : 9;
      progress.value = video.currentTime;
      dialog.classList.toggle(
        "reveal-wordmark",
        video.currentTime >= Number(config.logoAt ?? 8),
      );
      updateBuffer();
    },
    signal,
  );
  ["loadedmetadata", "loadeddata", "progress", "canplay"].forEach((event) =>
    listen(video, event, updateBuffer, signal),
  );
  listen(
    pause,
    "click",
    () => {
      if (video.paused) play();
      else {
        video.pause();
        clearTimeout(deadline);
        pause.textContent = "Resume";
        pause.setAttribute("aria-label", "Resume opening film");
      }
    },
    signal,
  );
  listen(
    sound,
    "click",
    () => {
      video.muted = !video.muted;
      sound.textContent = video.muted ? "Sound off" : "Sound on";
      sound.setAttribute("aria-pressed", String(!video.muted));
    },
    signal,
  );
  listen(
    volume,
    "input",
    () => {
      video.volume = Number(volume.value) / 100;
    },
    signal,
  );
  listen(
    document,
    "visibilitychange",
    () => {
      if (document.hidden && dialog.open) close(true);
    },
    signal,
  );
  listen(
    matchMedia("(prefers-reduced-motion: reduce)"),
    "change",
    () => {
      if (dialog.open) close(true);
    },
    signal,
  );
  listen(
    signal,
    "abort",
    () => {
      clearTimers();
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (dialog.open) dialog.close();
      lock();
    },
    undefined,
    { once: true },
  );
  try {
    const response = await fetch("data/cinematic.json", {
      signal,
      cache: "no-cache",
    });
    if (!response.ok) throw new Error("Missing cinematic manifest");
    config = await response.json();
    const choose =
      innerWidth <= 600 && config.mobile?.length
        ? config.mobile
        : config.desktop;
    sources = (Array.isArray(choose) ? choose : []).filter((source) => {
      if (
        !source ||
        !["video/mp4", "video/webm"].includes(source.type) ||
        typeof source.src !== "string"
      )
        return false;
      const url = new URL(source.src, location.href);
      return (
        url.origin === location.origin &&
        /\.(mp4|webm)$/i.test(url.pathname) &&
        Boolean(video.canPlayType(source.type))
      );
    });
    document.documentElement.dataset.film = sources.length
      ? "available"
      : "unavailable";
    replay.hidden = !sources.length;
    status.textContent = sources.length
      ? "The Panther Awakening · Original opening film"
      : "Opening film unavailable. Explore the collection without waiting.";
    if (
      sources.length &&
      !seen() &&
      !location.hash &&
      !reducedMotion() &&
      !navigator.connection?.saveData
    )
      open();
  } catch (error) {
    if (error.name !== "AbortError") {
      document.documentElement.dataset.film = "unavailable";
      replay.hidden = true;
      status.textContent =
        "Opening film unavailable. The collection is ready to explore.";
    }
  }
}
