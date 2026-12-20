"use strict";

// The photo catalogue lives in photos.js; UI state stays here.
const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const grid = $("gallery-grid");
const dialog = $("lightbox");
const search = $("search");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
const lightRendering = Boolean(
  navigator.connection?.saveData ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4),
);
const asset = (photo) =>
  photo.id === "awakening"
    ? "assets/cinematics/awakening-original.png"
    : `assets/${photo.id}.jpg`;
const previewAsset = (id, width = 1280) =>
  id === "awakening"
    ? `assets/cinematics/awakening-${width}.webp`
    : `assets/${id}-${width}.webp`;
root.dataset.rendering = lightRendering ? "light" : "full";
const fieldGuide = {
  lion: {
    species: "Panthera leo",
    note: "Lion · Big cat",
    tags: ["Mammals", "African Safari"],
  },
  elephant: {
    species: "African elephant · Loxodonta species",
    note: "Exact species is not independently verified.",
    tags: ["African Safari"],
  },
  leopard: {
    species: "Panthera pardus",
    note: "Leopard · Big cat",
    tags: ["Mammals"],
  },
  eagle: {
    species: "Bird of prey",
    note: "Exact species is not independently verified.",
    tags: [],
  },
  tiger: {
    species: "Panthera tigris",
    note: "Tiger · Big cat",
    tags: ["Mammals"],
  },
  toucan: {
    species: "Toucan · Family Ramphastidae",
    note: "Exact species is not independently verified.",
    tags: ["Rainforest Wildlife"],
  },
  turtle: {
    species: "Sea turtle · Marine reptile",
    note: "Exact species is not independently verified.",
    tags: ["Reptiles"],
  },
  fox: { species: "Vulpes vulpes", note: "Red fox · Mammal", tags: [] },
};
function categoriesFor(photo) {
  return [photo.category, ...fieldGuide[photo.id].tags];
}
const storage = {
  read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* The gallery works with browser storage disabled. */
    }
  },
};
const initialSaved = storage.read("wildora-favourites", []);
const saved = new Set(
  Array.isArray(initialSaved)
    ? initialSaved.filter((id) => photos.some((photo) => photo.id === id))
    : [],
);
let currentCategory = "All";
let savedOnly = false;
let filtered = [...photos];
let viewerPhotos = [];
let activeIndex = 0;
let opener = null;
let visionEnabled = false;
let toastTimer;
let viewerVersion = 0;
let viewerClosing = false;
let discoveryPredicate = () => true;
function animate(element, frames, options = {}) {
  if (motionPreference.matches || !element.animate) return null;
  return element.animate(frames, {
    duration: 550,
    easing: "cubic-bezier(.22,1,.36,1)",
    ...options,
  });
}
function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function syncBodyLock() {
  document.body.classList.toggle("modal-open", dialog.open || $("intro").open);
}

// Reveal once, rather than keeping an animation loop alive for every card.
const revealObserver =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.06 },
      )
    : null;
function reveal(element, delay = 0) {
  if (!revealObserver || motionPreference.matches) return;
  element.classList.add("reveal");
  element.style.setProperty("--delay", `${delay}ms`);
  revealObserver.observe(element);
}

// Build only filters backed by photographs in this collection.
const categoryOrder = [
  "All",
  "Big cats",
  "Mammals",
  "Birds",
  "Marine life",
  "Reptiles",
  "Rainforest Wildlife",
  "African Safari",
];
categoryOrder.forEach((category) => {
  if (
    category !== "All" &&
    !photos.some((photo) => categoriesFor(photo).includes(category))
  )
    return;
  const button = document.createElement("button");
  button.className = "filter";
  button.dataset.category = category;
  button.textContent = category === "All" ? "All wildlife" : category;
  button.addEventListener("click", () => {
    currentCategory = category;
    renderGallery();
  });
  $("filters").append(button);
});
function setHeart(button, id) {
  const selected = saved.has(id);
  button.textContent = selected ? "♥" : "♡";
  button.classList.toggle("active", selected);
  button.setAttribute("aria-pressed", String(selected));
  const photo = photos.find((item) => item.id === id);
  button.setAttribute(
    "aria-label",
    `${selected ? "Remove" : "Save"} ${photo.title} ${selected ? "from" : "to"} favourites`,
  );
}
function toggleSaved(id) {
  const existed = saved.has(id);
  existed ? saved.delete(id) : saved.add(id);
  storage.write("wildora-favourites", [...saved]);
  if (savedOnly) renderGallery();
  document.querySelectorAll(".favourite").forEach((button) => {
    setHeart(button, button.dataset.id);
    if (button.dataset.id === id)
      animate(button, [{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], {
        duration: 320,
      });
  });
  $("saved-count").textContent = saved.size;
  if (dialog.open) setHeart($("lightbox-save"), viewerPhotos[activeIndex].id);
  document.dispatchEvent(new CustomEvent("wildora:saved"));
  notify(existed ? "Removed from your collection" : "Saved to your collection");
}
function renderGallery() {
  const query = search.value.trim().toLowerCase();
  filtered = photos.filter((photo) => {
    const matchesCategory =
      currentCategory === "All" ||
      categoriesFor(photo).includes(currentCategory);
    const searchable = [
      photo.title,
      photo.animal,
      photo.habitat,
      photo.description,
      fieldGuide[photo.id].species,
      ...categoriesFor(photo),
    ]
      .join(" ")
      .toLowerCase();
    return (
      matchesCategory &&
      discoveryPredicate(photo) &&
      (!savedOnly || saved.has(photo.id)) &&
      (!query || searchable.includes(query))
    );
  });
  grid
    .querySelectorAll(".reveal")
    .forEach((card) => revealObserver?.unobserve(card));
  grid.classList.toggle(
    "filtered",
    currentCategory !== "All" || savedOnly || Boolean(query),
  );
  const fragment = document.createDocumentFragment();
  filtered.forEach((photo) => {
    const article = document.createElement("article");
    article.className = "photo-card";
    article.dataset.photo = photo.id;
    const open = document.createElement("button");
    open.className = "open-photo";
    open.setAttribute(
      "aria-label",
      `Explore photograph: ${photo.title}, ${photo.animal}`,
    );
    const image = document.createElement("img");
    image.className = "photo";
    image.src = asset(photo);
    const picture = document.createElement("picture");
    const source = document.createElement("source");
    source.type = "image/webp";
    source.srcset = `${previewAsset(photo.id, 640)} 640w, ${previewAsset(photo.id)} 1280w`;
    source.sizes = "(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 60vw";
    picture.append(source, image);
    image.alt = `${photo.animal} — ${photo.title}`;
    image.loading = "lazy";
    image.decoding = "async";
    image.style.objectPosition = photo.position;
    const shade = document.createElement("span");
    shade.className = "photo-shade";
    const spotlight = document.createElement("span");
    spotlight.className = "photo-spotlight";
    const info = document.createElement("span");
    info.className = "photo-info";
    info.innerHTML = `<small>${photo.category}</small><strong>${photo.title}</strong><span>${photo.animal} / ${photo.habitat}</span>`;
    const notes = document.createElement("span");
    notes.className = "field-notes";
    notes.textContent = `${fieldGuide[photo.id].species} · ${fieldGuide[photo.id].note}`;
    const arrow = document.createElement("span");
    arrow.className = "photo-open";
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");
    open.append(picture, shade, spotlight, info, notes, arrow);
    open.addEventListener("click", () => openViewer(photo.id, open));
    const favourite = document.createElement("button");
    favourite.className = "favourite";
    favourite.dataset.id = photo.id;
    setHeart(favourite, photo.id);
    favourite.addEventListener("click", () => toggleSaved(photo.id));
    const caption = document.createElement("div");
    caption.className = "card-caption";
    const species = document.createElement("span");
    species.textContent = fieldGuide[photo.id].species;
    const credit = document.createElement("a");
    credit.href = photo.source;
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    credit.textContent = `© ${photo.credit} ↗`;
    credit.setAttribute(
      "aria-label",
      `Photograph by ${photo.credit}, view original on Unsplash`,
    );
    caption.append(species, credit);
    article.append(open, favourite, caption);
    attachCardDepth(open);
    fragment.append(article);
  });
  grid.replaceChildren(fragment);
  grid
    .querySelectorAll(".photo-card")
    .forEach((card, index) => reveal(card, Math.min(index * 55, 180)));
  $("empty").hidden = filtered.length > 0;
  $("result-count").textContent =
    `${String(filtered.length).padStart(2, "0")} ${filtered.length === 1 ? "ENCOUNTER" : "ENCOUNTERS"}${savedOnly ? " / YOUR COLLECTION" : " / THE COLLECTION"}`;
  $("clear").hidden = currentCategory === "All" && !query && !savedOnly;
  $("saved-count").textContent = saved.size;
  $("saved-toggle").setAttribute("aria-pressed", String(savedOnly));
  document.querySelectorAll(".filter").forEach((button) => {
    const selected = button.dataset.category === currentCategory;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.dispatchEvent(new CustomEvent("wildora:gallery"));
}
function resetFilters() {
  document.dispatchEvent(new CustomEvent("wildora:reset"));
  currentCategory = "All";
  savedOnly = false;
  search.value = "";
  renderGallery();
}
search.addEventListener("input", renderGallery);
$("clear").addEventListener("click", resetFilters);
$("empty-reset").addEventListener("click", resetFilters);
$("saved-toggle").addEventListener("click", () => {
  savedOnly = !savedOnly;
  currentCategory = "All";
  search.value = "";
  renderGallery();
  $("gallery").scrollIntoView({
    behavior: motionPreference.matches ? "instant" : "smooth",
  });
});
function setVision(enabled) {
  visionEnabled = enabled;
  grid.classList.toggle("wild-vision", enabled);
  dialog.classList.toggle("viewer-vision", enabled);
  $("wild-vision").setAttribute("aria-pressed", String(enabled));
  $("viewer-vision").setAttribute("aria-pressed", String(enabled));
  $("viewer-vision").setAttribute(
    "aria-label",
    `${enabled ? "Disable" : "Enable"} Wild Vision`,
  );
  $("vision-help").hidden = !enabled;
  if (dialog.open)
    animate(
      $("lightbox-image"),
      [{ filter: "blur(3px)" }, { filter: "blur(0)" }],
      { duration: 450 },
    );
}
$("wild-vision").addEventListener("click", () => setVision(!visionEnabled));
$("viewer-vision").addEventListener("click", () => setVision(!visionEnabled));
function setTheme(theme) {
  root.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "☼" : "☾";
  $("theme").setAttribute(
    "aria-label",
    `Switch to ${theme === "dark" ? "light" : "dark"} mode`,
  );
  storage.write("wildora-theme", theme);
}
setTheme(storage.read("wildora-theme", "dark") === "light" ? "light" : "dark");
$("theme").addEventListener("click", () =>
  setTheme(root.dataset.theme === "dark" ? "light" : "dark"),
);
const heroPhotos = [
  {
    id: "awakening",
    title: "The Untamed Realm",
    habitat: "Original generated rainforest",
    animal: "Black panther artwork",
  },
  ...photos.slice(0, 3),
];
let heroIndex = 0;
let heroTimer;
function showHero(index, initial = false) {
  heroIndex = (index + heroPhotos.length) % heroPhotos.length;
  const photo = heroPhotos[heroIndex];
  clearTimeout(heroTimer);
  const apply = () => {
    $("hero-image").style.backgroundImage = `url("${asset(photo)}")`;
    if (
      CSS.supports(
        "background-image",
        'image-set(url("a.webp") type("image/webp"))',
      )
    ) {
      const preview = previewAsset(
        photo.id,
        photo.id === "awakening" ? 1280 : innerWidth <= 600 ? 640 : 1280,
      );
      const fallbackType =
        photo.id === "awakening" ? "image/png" : "image/jpeg";
      $("hero-image").style.backgroundImage =
        `image-set(url("${preview}") type("image/webp"), url("${asset(photo)}") type("${fallbackType}"))`;
    }
    $("hero-image").classList.toggle("hero-lion", photo.id === "lion");
    $("hero-image").classList.remove("changing");
    $("hero-name").textContent = photo.title;
    $("hero-location").textContent = `${photo.habitat} · ${photo.animal}`;
    $("hero-counter").textContent = String(heroIndex + 1).padStart(2, "0");
    $("hero-progress").style.width =
      `${((heroIndex + 1) / heroPhotos.length) * 100}%`;
  };
  if (initial || motionPreference.matches) apply();
  else {
    $("hero-image").classList.add("changing");
    heroTimer = setTimeout(apply, 350);
  }
}
$("hero-prev").addEventListener("click", () => showHero(heroIndex - 1));
$("hero-next").addEventListener("click", () => showHero(heroIndex + 1));
showHero(0, true);

// Shared image movement uses real source and contained-image bounds.
async function sharedImageTransition(source, opening) {
  if (
    !source ||
    !finePointer.matches ||
    motionPreference.matches ||
    lightRendering
  )
    return;
  const target = $("lightbox-image");
  if (!target.complete || !target.naturalWidth) return;
  const sourceRect = source.getBoundingClientRect();
  if (sourceRect.bottom < 0 || sourceRect.top > innerHeight) return;
  const frame = $("image-frame").getBoundingClientRect();
  const ratio = Math.min(
    frame.width / target.naturalWidth,
    frame.height / target.naturalHeight,
  );
  const width = target.naturalWidth * ratio;
  const height = target.naturalHeight * ratio;
  const targetRect = {
    left: frame.left + (frame.width - width) / 2,
    top: frame.top + (frame.height - height) / 2,
    width,
    height,
  };
  const clone = target.cloneNode();
  clone.removeAttribute("id");
  clone.alt = "";
  clone.setAttribute("aria-hidden", "true");
  Object.assign(clone.style, {
    position: "fixed",
    margin: "0",
    zIndex: "5",
    pointerEvents: "none",
    objectFit: "cover",
    maxWidth: "none",
  });
  dialog.append(clone);
  target.style.visibility = "hidden";
  const frameFor = (rect) => ({
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
  const frames = [frameFor(sourceRect), frameFor(targetRect)];
  if (!opening) frames.reverse();
  const animation = animate(clone, frames, { duration: 600, fill: "both" });
  try {
    await animation?.finished;
  } catch {
    /* Navigation can supersede this transition. */
  }
  clone.remove();
  target.style.visibility = "";
}
async function openViewer(id, button, collection = filtered) {
  viewerPhotos = [...collection];
  activeIndex = viewerPhotos.findIndex((photo) => photo.id === id);
  if (activeIndex < 0) return;
  opener = button;
  viewerClosing = false;
  dialog.showModal();
  syncBodyLock();
  renderViewer();
  $("close-lightbox").focus();
  const version = viewerVersion;
  try {
    await $("lightbox-image").decode();
  } catch {
    return;
  }
  if (version === viewerVersion && dialog.open)
    sharedImageTransition(button?.querySelector("img"), true);
}
async function closeViewer() {
  if (!dialog.open || viewerClosing) return;
  viewerClosing = true;
  if (document.fullscreenElement)
    await document.exitFullscreen().catch(() => {});
  setZoom(1);
  const source =
    opener?.isConnected &&
    opener.closest(".photo-card")?.dataset.photo ===
      viewerPhotos[activeIndex]?.id
      ? opener.querySelector("img")
      : null;
  await sharedImageTransition(source, false);
  dialog.close();
}
function changePhoto(delta) {
  if (viewerClosing || !viewerPhotos.length) return;
  activeIndex =
    (activeIndex + delta + viewerPhotos.length) % viewerPhotos.length;
  renderViewer();
}
function renderViewer() {
  const photo = viewerPhotos[activeIndex];
  if (!photo) return;
  document.dispatchEvent(
    new CustomEvent("wildora:view", { detail: { id: photo.id } }),
  );
  viewerVersion += 1;
  const version = viewerVersion;
  setZoom(1);
  $("lightbox-image").src = asset(photo);
  $("lightbox-image").alt = `${photo.animal} — ${photo.title}`;
  $("lightbox-title").textContent = photo.title;
  $("lightbox-category").textContent = `${photo.category} / ${photo.habitat}`;
  $("lightbox-description").textContent = photo.description;
  $("lightbox-species").textContent =
    `${fieldGuide[photo.id].species} · ${fieldGuide[photo.id].note}`;
  $("lightbox-credit").href = photo.source;
  $("lightbox-credit").textContent =
    `Photography: ${photo.credit} / Unsplash ↗`;
  $("observation-label").textContent =
    `${photo.animal.toUpperCase()} / ${photo.habitat.toUpperCase()}`;
  $("lightbox-count").textContent =
    `${String(activeIndex + 1).padStart(2, "0")} / ${String(viewerPhotos.length).padStart(2, "0")}`;
  setHeart($("lightbox-save"), photo.id);
  $("prev").disabled = $("next").disabled = viewerPhotos.length <= 1;
  const thumbs = document.createDocumentFragment();
  viewerPhotos.forEach((item, index) => {
    const button = document.createElement("button");
    button.className = `thumb${index === activeIndex ? " active" : ""}`;
    button.setAttribute("aria-label", `View ${item.title}`);
    if (index === activeIndex) button.setAttribute("aria-current", "true");
    const image = document.createElement("img");
    image.src = asset(item);
    image.srcset = `assets/thumbnails/${item.id}.webp 160w`;
    image.sizes = "58px";
    image.alt = "";
    image.loading = "lazy";
    button.append(image);
    button.addEventListener("click", () => {
      if (viewerClosing) return;
      activeIndex = index;
      renderViewer();
      $("thumbnails").children[index]?.focus({ preventScroll: true });
    });
    thumbs.append(button);
  });
  $("thumbnails").replaceChildren(thumbs);
  $("lightbox-image")
    .decode()
    .then(() => {
      if (version === viewerVersion && dialog.open)
        animate($("lightbox-image"), [{ opacity: 0.25 }, { opacity: 1 }], {
          duration: 450,
        });
    })
    .catch(() => {
      if (version === viewerVersion)
        notify("This photograph could not load. Try the next frame.");
    });
  animate(document.querySelector(".lightbox-caption"), [
    { opacity: 0, transform: "translateY(8px)" },
    { opacity: 1, transform: "none" },
  ]);
}

// Unified pointer gestures: mouse drag, touch pan, pinch, tap and swipe.
let zoomScale = 1;
let panX = 0;
let panY = 0;
const pointers = new Map();
let gesture = null;
let pinch = null;
const imageFrame = $("image-frame");
function updateImageTransform() {
  const rect = imageFrame.getBoundingClientRect();
  const image = $("lightbox-image");
  const ratio = image.naturalWidth
    ? Math.min(
        rect.width / image.naturalWidth,
        rect.height / image.naturalHeight,
      )
    : 1;
  const maxX = Math.max(
    0,
    ((image.naturalWidth || rect.width) * ratio * zoomScale - rect.width) / 2,
  );
  const maxY = Math.max(
    0,
    ((image.naturalHeight || rect.height) * ratio * zoomScale - rect.height) /
      2,
  );
  panX = Math.max(-maxX, Math.min(maxX, panX));
  panY = Math.max(-maxY, Math.min(maxY, panY));
  image.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${zoomScale})`;
  imageFrame.classList.toggle("zoomed", zoomScale > 1);
  $("zoom").textContent = zoomScale > 1 ? "−" : "+";
  $("zoom").setAttribute("aria-pressed", String(zoomScale > 1));
  $("zoom").setAttribute(
    "aria-label",
    zoomScale > 1 ? "Reset zoom" : "Zoom in",
  );
}
function setZoom(value) {
  zoomScale = Math.max(1, Math.min(4, value));
  if (zoomScale === 1) {
    panX = 0;
    panY = 0;
  }
  updateImageTransform();
}
function pointerDistance() {
  const [a, b] = [...pointers.values()];
  return Math.hypot(a.x - b.x, a.y - b.y);
}
imageFrame.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  imageFrame.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 1)
    gesture = {
      x: event.clientX,
      y: event.clientY,
      panX,
      panY,
      time: performance.now(),
      moved: false,
      pinched: false,
    };
  if (pointers.size === 2) {
    pinch = { distance: pointerDistance(), scale: zoomScale };
    gesture.pinched = true;
  }
  imageFrame.classList.add("dragging");
});
imageFrame.addEventListener("pointermove", (event) => {
  if (!pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (pointers.size === 2 && pinch) {
    setZoom((pinch.scale * pointerDistance()) / Math.max(pinch.distance, 1));
    return;
  }
  if (!gesture || gesture.pinched) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (Math.hypot(dx, dy) > 8) gesture.moved = true;
  if (zoomScale > 1) {
    panX = gesture.panX + dx;
    panY = gesture.panY + dy;
    updateImageTransform();
  }
});
function finishPointer(event) {
  const wasTracked = pointers.delete(event.pointerId);
  if (!wasTracked) return;
  if (
    event.type !== "pointercancel" &&
    pointers.size === 0 &&
    gesture &&
    !gesture.pinched
  ) {
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (
      zoomScale === 1 &&
      Math.abs(dx) > 65 &&
      Math.abs(dx) > Math.abs(dy) * 1.3
    )
      changePhoto(dx > 0 ? -1 : 1);
    else if (!gesture.moved && performance.now() - gesture.time < 450)
      setZoom(zoomScale > 1 ? 1 : 2);
  }
  if (pointers.size < 2) pinch = null;
  if (pointers.size === 0) {
    gesture = null;
    imageFrame.classList.remove("dragging");
  }
}
imageFrame.addEventListener("pointerup", finishPointer);
imageFrame.addEventListener("pointercancel", finishPointer);
imageFrame.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    setZoom(zoomScale * (event.deltaY < 0 ? 1.12 : 0.89));
  },
  { passive: false },
);
window.addEventListener("resize", updateImageTransform);
$("zoom").addEventListener("click", () => setZoom(zoomScale > 1 ? 1 : 2));
$("prev").addEventListener("click", () => changePhoto(-1));
$("next").addEventListener("click", () => changePhoto(1));
$("close-lightbox").addEventListener("click", closeViewer);
$("lightbox-save").addEventListener("click", () =>
  toggleSaved(viewerPhotos[activeIndex].id),
);
$("download").addEventListener("click", () => {
  const photo = viewerPhotos[activeIndex];
  const link = document.createElement("a");
  link.href = asset(photo);
  link.download = `wildora-${photo.id}.jpg`;
  document.body.append(link);
  link.click();
  link.remove();
});
async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (root.requestFullscreen) await root.requestFullscreen();
    else
      notify(
        "Fullscreen is unavailable. The viewer already fills the mobile screen.",
      );
  } catch {
    notify(
      "Fullscreen is unavailable here. Continue in the photograph viewer.",
    );
  }
}
$("fullscreen").addEventListener("click", toggleFullscreen);
document.addEventListener("fullscreenchange", () => {
  $("fullscreen").setAttribute(
    "aria-label",
    document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen",
  );
  updateImageTransform();
});
dialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  closeViewer();
});
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeViewer();
});
dialog.addEventListener("close", () => {
  viewerVersion += 1;
  viewerClosing = false;
  pointers.clear();
  gesture = null;
  pinch = null;
  setZoom(1);
  syncBodyLock();
  (opener?.isConnected ? opener : $("saved-toggle")).focus({
    preventScroll: true,
  });
});
dialog.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "arrowright") {
    event.preventDefault();
    changePhoto(key === "arrowleft" ? -1 : 1);
  }
  if (key === "z") {
    event.preventDefault();
    setZoom(zoomScale > 1 ? 1 : 2);
  }
  if (key === "f") {
    event.preventDefault();
    toggleFullscreen();
  }
});

// Desktop depth, spotlight and cursor. No continuous animation loop.
const cursor = $("custom-cursor");
function attachCardDepth(button) {
  let pending = false;
  let latest;
  button.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || motionPreference.matches || lightRendering)
      return;
    latest = event;
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (!button.isConnected) return;
      const rect = button.getBoundingClientRect();
      const x = (latest.clientX - rect.left) / rect.width;
      const y = (latest.clientY - rect.top) / rect.height;
      button.style.setProperty("--tilt-x", `${(0.5 - y) * 3}deg`);
      button.style.setProperty("--tilt-y", `${(x - 0.5) * 3}deg`);
      button.style.setProperty("--spot-x", `${x * 100}%`);
      button.style.setProperty("--spot-y", `${y * 100}%`);
      cursor.style.transform = `translate3d(${latest.clientX - 35}px, ${latest.clientY - 35}px, 0)`;
      cursor.classList.add("active");
    });
  });
  button.addEventListener("pointerleave", () => {
    button.style.setProperty("--tilt-x", "0deg");
    button.style.setProperty("--tilt-y", "0deg");
    cursor.classList.remove("active");
  });
}
document.querySelectorAll(".magnetic").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    if (!finePointer.matches || motionPreference.matches || lightRendering)
      return;
    const rect = button.getBoundingClientRect();
    button.style.translate = `${(event.clientX - rect.left - rect.width / 2) * 0.1}px ${(event.clientY - rect.top - rect.height / 2) * 0.15}px`;
  });
  button.addEventListener("pointerleave", () => {
    button.style.translate = "0 0";
  });
});
$("home").addEventListener("pointermove", (event) => {
  if (!finePointer.matches || motionPreference.matches || lightRendering)
    return;
  const rect = $("home").getBoundingClientRect();
  $("home").style.setProperty(
    "--hero-x",
    `${((event.clientX - rect.left) / rect.width - 0.5) * 10}px`,
  );
  $("home").style.setProperty(
    "--hero-y",
    `${((event.clientY - rect.top) / rect.height - 0.5) * 7}px`,
  );
});
$("home").addEventListener("pointerleave", () => {
  $("home").style.setProperty("--hero-x", "0px");
  $("home").style.setProperty("--hero-y", "0px");
});

// The sticky expedition image follows the chapter nearest the reading line.
const chapters = [...document.querySelectorAll(".chapter")];
let chapterIndex = -1;
let scrollPending = false;
function updateScroll() {
  scrollPending = false;
  document
    .querySelector(".site-header")
    .classList.toggle("scrolled", scrollY > 24);
  const line = innerWidth <= 600 ? innerHeight * 0.72 : innerHeight * 0.5;
  let nearest = 0;
  let distance = Infinity;
  chapters.forEach((chapter, index) => {
    const rect = chapter.getBoundingClientRect();
    const difference = Math.abs(rect.top + rect.height / 2 - line);
    if (difference < distance) {
      nearest = index;
      distance = difference;
    }
  });
  if (nearest !== chapterIndex) {
    chapterIndex = nearest;
    document
      .querySelectorAll(".chapter-image")
      .forEach((image, index) =>
        image.classList.toggle("active", index === nearest),
      );
    document.querySelector(".expedition-stage").dataset.environment =
      chapters[nearest].dataset.environment;
    $("chapter-current").textContent =
      `${String(nearest + 1).padStart(2, "0")} — 04`;
  }
}
window.addEventListener(
  "scroll",
  () => {
    if (!scrollPending) {
      scrollPending = true;
      requestAnimationFrame(updateScroll);
    }
  },
  { passive: true },
);
window.addEventListener("resize", updateScroll);
document
  .querySelectorAll(".chapter-open")
  .forEach((button) =>
    button.addEventListener("click", () =>
      openViewer(button.dataset.id, button, photos),
    ),
  );
if ("IntersectionObserver" in window) {
  const navigationObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        document.querySelectorAll(".site-header nav a").forEach((link) => {
          if (link.hash === `#${entry.target.id}`)
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-20% 0px -55% 0px" },
  );
  document
    .querySelectorAll("main > section")
    .forEach((section) => navigationObserver.observe(section));
}

// Session-based photographic opening. No remote or unlicensed animal model.
const intro = $("intro");
let introRun = 0;
let introTimers = [];
let introOpener = null;
let soundContext = null;
function sessionSeen() {
  try {
    return sessionStorage.getItem("wildora-x-intro-seen") === "yes";
  } catch {
    return false;
  }
}
function rememberIntro() {
  try {
    sessionStorage.setItem("wildora-x-intro-seen", "yes");
  } catch {
    /* Playback remains skippable when session storage is blocked. */
  }
}
function stopSound() {
  if (soundContext) soundContext.close().catch(() => {});
  soundContext = null;
  $("intro-sound").textContent = "Sound off";
  $("intro-sound").setAttribute("aria-pressed", "false");
}
async function toggleSound() {
  if (soundContext) {
    stopSound();
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    $("intro-status").textContent = "Sound unavailable in this browser";
    return;
  }
  try {
    const context = new AudioContextClass();
    soundContext = context;
    const gain = context.createGain();
    gain.gain.value = 0.018;
    gain.connect(context.destination);
    // An original low ambient chord, not a recording of wildlife.
    [55, 82.41, 110].forEach((frequency) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      oscillator.connect(gain);
      oscillator.start();
    });
    await context.resume();
    if (soundContext !== context) return;
    $("intro-sound").textContent = "Sound on";
    $("intro-sound").setAttribute("aria-pressed", "true");
  } catch {
    stopSound();
  }
}
function scheduleIntro(callback, delay) {
  introTimers.push(setTimeout(callback, delay));
}
function finishIntro(immediate = false) {
  introRun += 1;
  introTimers.forEach(clearTimeout);
  introTimers = [];
  rememberIntro();
  stopSound();
  intro.classList.add("leaving");
  const close = () => {
    if (intro.open) intro.close();
    intro.className = "";
    syncBodyLock();
    if (introOpener?.isConnected) introOpener.focus({ preventScroll: true });
    else $("home").querySelector(".cta").focus({ preventScroll: true });
  };
  if (immediate || motionPreference.matches) close();
  else scheduleIntro(close, 850);
}
function loadIntroImage(path) {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => resolve(false), 7000);
    image.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    image.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    image.src = path;
  });
}
async function playIntro(replay = false) {
  if (intro.open || dialog.open) return;
  introOpener = replay ? $("replay-intro") : null;
  const run = ++introRun;
  intro.className = "";
  $("intro-title").innerHTML = "The wild<br /><em>is waiting.</em>";
  $("intro-kicker").textContent = "EVERY ENCOUNTER STARTS WITH STILLNESS";
  $("intro-note").textContent = "Original generated artwork / cinematic study";
  $("intro-status").textContent = "Preparing the encounter…";
  $("intro-loading").value = 0;
  $("intro-percent").textContent = "0%";
  intro.showModal();
  syncBodyLock();
  $("skip-intro").focus();
  // A stalled asset must never trap visitors in the opening.
  scheduleIntro(() => {
    if (run === introRun) finishIntro();
  }, 16000);
  let loaded = 0;
  const results = await Promise.all(
    [
      $("intro-image").currentSrc || "assets/cinematics/awakening-1280.webp",
      "assets/textures/foreground.webp",
    ].map(async (path) => {
      const success = await loadIntroImage(path);
      if (run === introRun) {
        loaded += 1;
        $("intro-loading").value = loaded * 50;
        $("intro-percent").textContent = `${loaded * 50}%`;
        $("intro-status").textContent =
          `${loaded} / 2 artwork assets processed`;
      }
      return success;
    }),
  );
  if (run !== introRun || !intro.open) return;
  introTimers.forEach(clearTimeout);
  introTimers = [];
  if (!results.every(Boolean)) {
    $("intro-status").textContent = "Opening the collection…";
    finishIntro();
    return;
  }
  $("intro-status").textContent = "02 / 02 ARTWORK ASSETS READY";
  intro.classList.add("playing");
  if (motionPreference.matches) {
    $("intro-title").textContent = "WILDORA X";
    $("intro-kicker").textContent = "WELCOME TO THE WILD";
    scheduleIntro(() => finishIntro(true), 1400);
    return;
  }
  const duration = innerWidth <= 600 || lightRendering ? 6500 : 9000;
  scheduleIntro(() => {
    $("intro-kicker").textContent = "LOOK CLOSER. FEEL MORE.";
    animate(
      document.querySelector(".intro-copy"),
      [{ opacity: 0.3 }, { opacity: 1 }],
      { duration: 1200 },
    );
  }, duration * 0.38);
  scheduleIntro(() => {
    intro.classList.add("reveal-wordmark");
    $("intro-title").textContent = "WILDORA X";
    $("intro-kicker").textContent = "THE UNTAMED, IN FOCUS";
    $("intro-note").textContent = "Your expedition begins here.";
  }, duration * 0.73);
  scheduleIntro(() => finishIntro(), duration);
}
$("skip-intro").addEventListener("click", () => finishIntro());
$("intro-sound").addEventListener("click", toggleSound);
$("replay-intro").addEventListener("click", () => playIntro(true));
intro.addEventListener("cancel", (event) => {
  event.preventDefault();
  finishIntro(true);
});
intro.addEventListener("close", syncBodyLock);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopSound();
    if (intro.open) finishIntro(true);
  }
});
motionPreference.addEventListener("change", () => {
  document
    .querySelectorAll(".reveal")
    .forEach((element) => element.classList.add("is-visible"));
  cursor.classList.remove("active");
  document.querySelectorAll(".open-photo").forEach((button) => {
    button.style.setProperty("--tilt-x", "0deg");
    button.style.setProperty("--tilt-y", "0deg");
  });
  if (intro.open) finishIntro(true);
});

renderGallery();
document
  .querySelectorAll(
    ".section-head, .toolbar, .expedition-heading, .chapter > *, .about-photo, .about-copy",
  )
  .forEach((element) => reveal(element));
updateScroll();
if (!sessionSeen() && !location.hash) playIntro();

// Optional realm modules use this boundary instead of reaching into UI state.
window.Wildora = Object.freeze({
  photos,
  fieldGuide,
  get filtered() {
    return [...filtered];
  },
  get currentPhoto() {
    return viewerPhotos[activeIndex];
  },
  get saved() {
    return new Set(saved);
  },
  open(id, button) {
    if (dialog.open) {
      viewerPhotos = [...photos];
      activeIndex = viewerPhotos.findIndex((photo) => photo.id === id);
      if (activeIndex >= 0) renderViewer();
    } else openViewer(id, button, photos);
  },
  setPredicate(predicate) {
    discoveryPredicate = predicate;
    renderGallery();
  },
  refresh: renderGallery,
  setVision,
  notify,
});
