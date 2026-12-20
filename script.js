"use strict";
const photos = [
  {
    id: "lion",
    title: "The King’s Gaze",
    animal: "Lion",
    category: "Big cats",
    habitat: "African savanna",
    layout: "tall",
    position: "center 38%",
    description:
      "A golden-maned lion emerges from darkness, its focused gaze capturing the quiet power of the wild.",
    credit: "Bro Takes Photos",
    source:
      "https://unsplash.com/photos/a-lion-with-a-black-background-S8U8ufsc1i8",
  },
  {
    id: "elephant",
    title: "Gentle Giants",
    animal: "African elephant",
    category: "Mammals",
    habitat: "African grasslands",
    layout: "wide",
    position: "center 55%",
    description:
      "A herd of elephants journeys together across lush grasslands, a portrait of strength and companionship.",
    credit: "Brian Kungu",
    source:
      "https://unsplash.com/id/foto/kawanan-gajah-berjalan-melintasi-lapangan-hijau-yang-subur-YlqfjBoM400",
  },
  {
    id: "leopard",
    title: "Silent Watcher",
    animal: "Leopard",
    category: "Big cats",
    habitat: "Woodland & forest",
    layout: "",
    position: "center",
    description:
      "A spotted big cat rests among branches, nearly disappearing into the textures of its surroundings.",
    credit: "William Warby",
    source:
      "https://unsplash.com/es/fotos/un-leopardo-acostado-en-la-rama-de-un-arbol-en-una-jungla-EsHykUuYq1E",
  },
  {
    id: "eagle",
    title: "Above the World",
    animal: "Soaring bird of prey",
    category: "Birds",
    habitat: "Mountain skies",
    layout: "",
    position: "center",
    description:
      "A bird of prey glides above snow-covered mountain ridges in a breathtaking expression of freedom.",
    credit: "Bernard Lammerding",
    source:
      "https://unsplash.com/it/foto/un-grande-uccello-che-vola-sopra-una-montagna-coperta-di-neve-nnW0XynIqoI",
  },
  {
    id: "tiger",
    title: "Forest Royalty",
    animal: "Tiger",
    category: "Big cats",
    habitat: "Asian forests",
    layout: "wide",
    position: "center 43%",
    description:
      "Bold stripes and an unwavering gaze make this tiger a striking portrait of forest wildlife.",
    credit: "Sabrina Rios",
    source:
      "https://unsplash.com/photos/a-majestic-tiger-stares-directly-at-the-viewer-OFj6zYk2KmQ",
  },
  {
    id: "toucan",
    title: "Colours of the Canopy",
    animal: "Toucan",
    category: "Birds",
    habitat: "Tropical rainforest",
    layout: "tall",
    position: "center",
    description:
      "A bright-billed toucan pauses on a rain-dampened branch among the deep greens of the rainforest.",
    credit: "Zdeněk Macháček",
    source:
      "https://unsplash.com/pt-br/fotografias/um-tucano-sentado-em-um-galho-na-chuva-w7ULTUtfccs",
  },
  {
    id: "turtle",
    title: "Beneath the Blue",
    animal: "Sea turtle",
    category: "Marine life",
    habitat: "Ocean",
    layout: "",
    position: "center",
    description:
      "A sea turtle glides through blue water, revealing the calm grace of life beneath the surface.",
    credit: "Jiawei Tang",
    source:
      "https://unsplash.com/photos/a-sea-turtle-swimming-in-the-blue-water-7h3ySoqx_AI",
  },
  {
    id: "fox",
    title: "A Quiet Wanderer",
    animal: "Red fox",
    category: "Mammals",
    habitat: "Temperate woodland",
    layout: "",
    position: "center",
    description:
      "A red fox walks through autumn leaves, its russet coat blending into the muted forest.",
    credit: "Zdeněk Macháček",
    source:
      "https://unsplash.com/photos/brown-fox-walking-on-dried-leaves-D0hILsoEXD4",
  },
];
const $ = (id) => document.getElementById(id);
const asset = (photo) => "assets/" + photo.id + ".jpg";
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
      /* unavailable in private or local mode */
    }
  },
};
const initialSaved = storage.read("wildora-favourites", []);
let saved = new Set(
  Array.isArray(initialSaved)
    ? initialSaved.filter((id) => photos.some((p) => p.id === id))
    : [],
);
let currentCategory = "All",
  savedOnly = false,
  filtered = [...photos],
  viewerPhotos = [],
  activeIndex = 0,
  zoomed = false,
  opener = null;
let toastTimeout,
  heroTimeout,
  heroIndex = 0;
const grid = $("gallery-grid"),
  dialog = $("lightbox"),
  search = $("search");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function animateElement(element, keyframes, options = {}) {
  if (motionPreference.matches || !element.animate) return;
  element.getAnimations().forEach((animation) => animation.cancel());
  element.animate(keyframes, {
    duration: 450,
    easing: "cubic-bezier(.22,1,.36,1)",
    ...options,
  });
}
const revealObserver =
  "IntersectionObserver" in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 },
      )
    : null;
function revealElement(element, delay = 0) {
  if (!revealObserver || motionPreference.matches) return;
  element.classList.add("reveal");
  element.style.setProperty("--reveal-delay", delay + "ms");
  revealObserver.observe(element);
}
function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => $("toast").classList.remove("show"), 2200);
}
function renderGallery() {
  const query = search.value.trim().toLowerCase();
  filtered = photos.filter(
    (p) =>
      (currentCategory === "All" || p.category === currentCategory) &&
      (!savedOnly || saved.has(p.id)) &&
      (!query ||
        [p.title, p.animal, p.category, p.habitat, p.description].some((v) =>
          v.toLowerCase().includes(query),
        )),
  );
  grid.classList.toggle(
    "filtered",
    currentCategory !== "All" || savedOnly || !!query,
  );
  const fragment = document.createDocumentFragment();
  filtered.forEach((photo, i) => {
    const article = document.createElement("article");
    article.className = "photo-card " + photo.layout;
    const open = document.createElement("button");
    open.className = "open-photo";
    open.type = "button";
    open.setAttribute(
      "aria-label",
      "View " + photo.title + " — " + photo.animal,
    );
    const img = document.createElement("img");
    img.className = "photo";
    img.src = asset(photo);
    img.alt = photo.animal + " — " + photo.title;
    img.loading = "lazy";
    img.decoding = "async";
    img.style.objectPosition = photo.position;
    const shade = document.createElement("span");
    shade.className = "photo-shade";
    const info = document.createElement("span");
    info.className = "photo-info";
    info.innerHTML =
      "<small>" +
      photo.category +
      "</small><strong>" +
      photo.title +
      "</strong><span>" +
      photo.habitat +
      "</span>";
    const arrow = document.createElement("span");
    arrow.className = "photo-open";
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");
    open.append(img, shade, info, arrow);
    open.addEventListener("click", () => openViewer(photo.id, open));
    const fav = document.createElement("button");
    fav.className = "favourite";
    fav.type = "button";
    fav.dataset.id = photo.id;
    setHeart(fav, photo.id);
    fav.addEventListener("click", () => toggleSaved(photo.id));
    article.append(open, fav);
    fragment.append(article);
  });
  grid
    .querySelectorAll(".reveal")
    .forEach((card) => revealObserver?.unobserve(card));
  grid.replaceChildren(fragment);
  grid
    .querySelectorAll(".photo-card")
    .forEach((card, i) => revealElement(card, Math.min(i * 65, 260)));
  $("empty").hidden = filtered.length !== 0;
  $("result-count").textContent =
    filtered.length +
    " " +
    (filtered.length === 1 ? "photograph" : "photographs") +
    (savedOnly ? " · saved" : "");
  $("clear").hidden = currentCategory === "All" && !query && !savedOnly;
  $("saved-count").textContent = saved.size;
  $("saved-toggle").setAttribute("aria-pressed", String(savedOnly));
  document.querySelectorAll(".filter").forEach((btn) => {
    const selected = btn.dataset.category === currentCategory;
    btn.classList.toggle("active", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });
}
function setHeart(button, id) {
  const selected = saved.has(id);
  button.textContent = selected ? "♥" : "♡";
  button.classList.toggle("active", selected);
  button.setAttribute("aria-pressed", String(selected));
  button.setAttribute(
    "aria-label",
    (selected ? "Remove " : "Save ") +
      photos.find((p) => p.id === id).title +
      (selected ? " from favourites" : " to favourites"),
  );
}
function toggleSaved(id) {
  const existed = saved.has(id);
  existed ? saved.delete(id) : saved.add(id);
  storage.write("wildora-favourites", [...saved]);
  if (savedOnly) renderGallery();
  else {
    document
      .querySelectorAll(".favourite")
      .forEach((btn) => setHeart(btn, btn.dataset.id));
    $("saved-count").textContent = saved.size;
  }
  if (dialog.open && viewerPhotos[activeIndex])
    setHeart($("lightbox-save"), viewerPhotos[activeIndex].id);
  document.querySelectorAll(".favourite, #lightbox-save").forEach((button) => {
    if (
      button.dataset.id === id ||
      (button.id === "lightbox-save" && viewerPhotos[activeIndex]?.id === id)
    )
      animateElement(
        button,
        [{ scale: 1 }, { scale: 1.25, offset: 0.4 }, { scale: 1 }],
        { duration: 360 },
      );
  });
  notify(existed ? "Removed from favourites" : "Added to favourites");
}
function resetFilters() {
  currentCategory = "All";
  savedOnly = false;
  search.value = "";
  renderGallery();
}
document.querySelectorAll(".filter").forEach((btn) =>
  btn.addEventListener("click", () => {
    currentCategory = btn.dataset.category;
    renderGallery();
  }),
);
search.addEventListener("input", renderGallery);
$("clear").addEventListener("click", resetFilters);
$("empty-reset").addEventListener("click", resetFilters);
$("saved-toggle").addEventListener("click", () => {
  savedOnly = !savedOnly;
  currentCategory = "All";
  search.value = "";
  renderGallery();
  document.getElementById("gallery").scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
});
const root = document.documentElement;
function setTheme(theme) {
  root.dataset.theme = theme;
  $("theme").textContent = theme === "dark" ? "☀" : "☾";
  $("theme").setAttribute(
    "aria-label",
    "Switch to " + (theme === "dark" ? "light" : "dark") + " mode",
  );
  storage.write("wildora-theme", theme);
}
setTheme(storage.read("wildora-theme", "dark") === "light" ? "light" : "dark");
$("theme").addEventListener("click", () =>
  setTheme(root.dataset.theme === "dark" ? "light" : "dark"),
);
const heroPhotos = photos.slice(0, 4);
function showHero(index, initial = false) {
  heroIndex = (index + heroPhotos.length) % heroPhotos.length;
  const photo = heroPhotos[heroIndex],
    image = $("hero-image");
  clearTimeout(heroTimeout);
  const apply = () => {
    image.style.backgroundImage = 'url("' + asset(photo) + '")';
    image.classList.toggle("hero-lion", photo.id === "lion");
    image.classList.remove("changing");
    $("hero-name").textContent = photo.title;
    $("hero-location").textContent = photo.habitat + " · " + photo.animal;
    $("hero-counter").textContent = String(heroIndex + 1).padStart(2, "0");
    $("hero-progress").style.width =
      ((heroIndex + 1) / heroPhotos.length) * 100 + "%";
  };
  if (initial || matchMedia("(prefers-reduced-motion: reduce)").matches)
    apply();
  else {
    image.classList.add("changing");
    heroTimeout = setTimeout(apply, 200);
  }
}
$("hero-prev").addEventListener("click", () => showHero(heroIndex - 1));
$("hero-next").addEventListener("click", () => showHero(heroIndex + 1));
showHero(0, true);
function openViewer(id, button) {
  viewerPhotos = [...filtered];
  activeIndex = viewerPhotos.findIndex((p) => p.id === id);
  opener = button;
  if (activeIndex < 0) return;
  dialog.showModal();
  document.body.style.overflow = "hidden";
  renderViewer();
  $("close-lightbox").focus();
  animateElement(dialog, [
    { opacity: 0, transform: "translateY(24px) scale(.96)" },
    { opacity: 1, transform: "translateY(0) scale(1)" },
  ]);
}
function changePhoto(delta) {
  if (!viewerPhotos.length) return;
  activeIndex =
    (activeIndex + delta + viewerPhotos.length) % viewerPhotos.length;
  renderViewer();
}
function renderViewer() {
  const p = viewerPhotos[activeIndex];
  if (!p) return;
  setZoom(false);
  $("lightbox-image").src = asset(p);
  $("lightbox-image").alt = p.animal + " — " + p.title;
  $("lightbox-title").textContent = p.title;
  $("lightbox-category").textContent = p.category + " · " + p.habitat;
  $("lightbox-description").textContent = p.description;
  $("lightbox-credit").href = p.source;
  $("lightbox-credit").textContent = "Photography: " + p.credit + " · Unsplash";
  $("lightbox-count").textContent =
    String(activeIndex + 1).padStart(2, "0") +
    " / " +
    String(viewerPhotos.length).padStart(2, "0");
  setHeart($("lightbox-save"), p.id);
  $("prev").disabled = $("next").disabled = viewerPhotos.length <= 1;
  const thumbs = document.createDocumentFragment();
  viewerPhotos.forEach((photo, i) => {
    const button = document.createElement("button");
    button.className = "thumb" + (i === activeIndex ? " active" : "");
    button.setAttribute("aria-label", "View " + photo.title);
    button.setAttribute("aria-current", String(i === activeIndex));
    const img = document.createElement("img");
    img.src = asset(photo);
    img.alt = "";
    button.append(img);
    button.addEventListener("click", () => {
      activeIndex = i;
      renderViewer();
      $("thumbnails").children[i]?.focus();
    });
    thumbs.append(button);
  });
  $("thumbnails").replaceChildren(thumbs);
  animateElement($("lightbox-image"), [{ opacity: 0 }, { opacity: 1 }], {
    duration: 380,
  });
  animateElement(document.querySelector(".lightbox-caption"), [
    { opacity: 0, transform: "translateY(8px)" },
    { opacity: 1, transform: "translateY(0)" },
  ]);
}
function setZoom(value) {
  zoomed = value;
  $("image-frame").classList.toggle("zoomed", zoomed);
  $("zoom").textContent = zoomed ? "−" : "+";
  $("zoom").setAttribute("aria-label", zoomed ? "Zoom out" : "Zoom in");
  $("zoom").setAttribute("aria-pressed", String(zoomed));
  $("lightbox-image").style.transformOrigin = "center";
}
$("close-lightbox").addEventListener("click", () => dialog.close());
$("prev").addEventListener("click", () => changePhoto(-1));
$("next").addEventListener("click", () => changePhoto(1));
$("zoom").addEventListener("click", () => setZoom(!zoomed));
$("lightbox-image").addEventListener("click", () => setZoom(!zoomed));
$("image-frame").addEventListener("pointermove", (e) => {
  if (!zoomed || e.pointerType !== "mouse") return;
  const r = $("image-frame").getBoundingClientRect();
  $("lightbox-image").style.transformOrigin =
    ((e.clientX - r.left) / r.width) * 100 +
    "% " +
    ((e.clientY - r.top) / r.height) * 100 +
    "%";
});
$("lightbox-save").addEventListener("click", () =>
  toggleSaved(viewerPhotos[activeIndex].id),
);
$("download").addEventListener("click", () => {
  const p = viewerPhotos[activeIndex];
  const a = document.createElement("a");
  a.href = asset(p);
  a.download = "wildora-" + p.id + ".jpg";
  document.body.append(a);
  a.click();
  a.remove();
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  document.body.style.overflow = "";
  setZoom(false);
  if (opener?.isConnected) opener.focus();
  else $("saved-toggle").focus();
});
dialog.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    changePhoto(-1);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    changePhoto(1);
  } else if (e.key.toLowerCase() === "z") {
    e.preventDefault();
    setZoom(!zoomed);
  }
});
let swipeStart = null;
$("image-frame").addEventListener(
  "touchstart",
  (e) => {
    swipeStart = e.changedTouches[0].clientX;
  },
  { passive: true },
);
$("image-frame").addEventListener(
  "touchend",
  (e) => {
    if (swipeStart === null) return;
    const diff = e.changedTouches[0].clientX - swipeStart;
    if (Math.abs(diff) > 65 && !zoomed) changePhoto(diff > 0 ? -1 : 1);
    swipeStart = null;
  },
  { passive: true },
);
renderGallery();
document
  .querySelectorAll(
    ".section-head, .toolbar, .about-photo, .about-copy, footer",
  )
  .forEach((element) => revealElement(element));
const header = document.querySelector(".site-header");
let scrollFramePending = false;
function updateScrollState() {
  header.classList.toggle("scrolled", window.scrollY > 24);
  scrollFramePending = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!scrollFramePending) {
      scrollFramePending = true;
      requestAnimationFrame(updateScrollState);
    }
  },
  { passive: true },
);
updateScrollState();
