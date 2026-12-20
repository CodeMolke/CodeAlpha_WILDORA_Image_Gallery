import { listen } from "./utils.js";

export function mountFieldLens(api, signal) {
  const grid = document.getElementById("gallery-grid");
  const toggle = document.getElementById("field-lens-toggle");
  const controls = document.getElementById("lens-controls");
  const power = document.getElementById("lens-power");
  let enabled = false;
  let activeButton = null;
  let point = { x: 0, y: 0 };
  let pending = false;
  let touch = null;
  let touchReady = null;
  let wasDragged = false;

  function draw() {
    pending = false;
    if (!enabled || !activeButton?.isConnected) return;
    const image = activeButton.querySelector(".photo");
    if (!image?.naturalWidth) return;
    let lens = activeButton.querySelector(".field-lens");
    if (!lens) {
      lens = document.createElement("span");
      lens.className = "field-lens";
      lens.setAttribute("aria-hidden", "true");
      const reticle = document.createElement("span");
      reticle.className = "lens-reticle";
      const label = document.createElement("span");
      label.className = "lens-label";
      const photo = api.photos.find(
        (item) => item.id === activeButton.closest(".photo-card").dataset.photo,
      );
      label.textContent = api.fieldGuide[photo.id].species;
      lens.style.backgroundImage = `url("assets/${photo.id}.jpg")`;
      lens.append(reticle, label);
      activeButton.append(lens);
    }
    const width = activeButton.clientWidth,
      height = activeButton.clientHeight;
    const diameter = Math.min(width * 0.55, 200);
    const x = Math.max(0, Math.min(width, point.x));
    const y = Math.max(0, Math.min(height, point.y));
    const zoom = Number(power.value);
    const fit =
      getComputedStyle(image).objectFit === "contain" ? Math.min : Math.max;
    const cover = fit(width / image.naturalWidth, height / image.naturalHeight);
    const renderedWidth = image.naturalWidth * cover,
      renderedHeight = image.naturalHeight * cover;
    const position = getComputedStyle(image).objectPosition.split(" ");
    const percent = (value) =>
      value?.endsWith("%") ? parseFloat(value) / 100 : 0.5;
    const offsetX = (width - renderedWidth) * percent(position[0]);
    const offsetY = (height - renderedHeight) * percent(position[1]);
    lens.style.width = lens.style.height = `${diameter}px`;
    lens.style.left = `${Math.max(0, Math.min(width - diameter, x - diameter / 2))}px`;
    lens.style.top = `${Math.max(0, Math.min(height - diameter, y - diameter / 2))}px`;
    lens.style.backgroundSize = `${renderedWidth * zoom}px ${renderedHeight * zoom}px`;
    lens.style.backgroundPosition = `${diameter / 2 - (x - offsetX) * zoom}px ${diameter / 2 - (y - offsetY) * zoom}px`;
    lens.classList.add("visible");
  }
  function schedule(button, clientX, clientY) {
    if (activeButton !== button)
      grid
        .querySelectorAll(".field-lens")
        .forEach((lens) => lens.classList.remove("visible"));
    activeButton = button;
    const rect = button.getBoundingClientRect();
    point = {
      x: ((clientX - rect.left) * button.clientWidth) / rect.width,
      y: ((clientY - rect.top) * button.clientHeight) / rect.height,
    };
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }
  listen(
    toggle,
    "click",
    () => {
      enabled = !enabled;
      toggle.setAttribute("aria-pressed", String(enabled));
      controls.hidden = !enabled;
      grid.classList.toggle("lens-enabled", enabled);
      document.getElementById("custom-cursor").style.display = enabled
        ? "none"
        : "";
      touchReady = null;
      if (!enabled)
        grid.querySelectorAll(".field-lens").forEach((lens) => lens.remove());
    },
    signal,
  );
  listen(
    power,
    "input",
    () => {
      document.getElementById("lens-power-value").textContent =
        `${power.value}×`;
      draw();
    },
    signal,
  );
  listen(
    grid,
    "pointermove",
    (event) => {
      if (!enabled) return;
      const button = event.target.closest(".open-photo");
      if (!button) return;
      if (
        touch &&
        Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 8
      )
        wasDragged = true;
      schedule(button, event.clientX, event.clientY);
    },
    signal,
  );
  listen(
    grid,
    "pointerdown",
    (event) => {
      if (!enabled || event.pointerType === "mouse") return;
      const button = event.target.closest(".open-photo");
      if (!button) return;
      button.setPointerCapture(event.pointerId);
      touch = { x: event.clientX, y: event.clientY };
      wasDragged = false;
      schedule(button, event.clientX, event.clientY);
    },
    signal,
  );
  listen(
    grid,
    "pointerup",
    () => {
      touch = null;
    },
    signal,
  );
  listen(
    grid,
    "pointercancel",
    () => {
      touch = null;
      touchReady = null;
    },
    signal,
  );
  listen(
    grid,
    "click",
    (event) => {
      if (!enabled || event.pointerType === "mouse" || event.detail === 0)
        return;
      const button = event.target.closest(".open-photo");
      if (!button) return;
      if (wasDragged || touchReady !== button) {
        event.preventDefault();
        event.stopImmediatePropagation();
        touchReady = button;
        wasDragged = false;
      }
    },
    signal,
    { capture: true },
  );
  listen(
    grid,
    "pointerleave",
    () =>
      grid
        .querySelectorAll(".field-lens")
        .forEach((lens) => lens.classList.remove("visible")),
    signal,
  );
  listen(
    grid,
    "focusin",
    (event) => {
      if (!enabled || !event.target.matches(".open-photo")) return;
      activeButton = event.target;
      point = {
        x: activeButton.clientWidth / 2,
        y: activeButton.clientHeight / 2,
      };
      draw();
    },
    signal,
  );
  listen(
    grid,
    "keydown",
    (event) => {
      if (!enabled || !event.target.matches(".open-photo")) return;
      const vectors = {
        ArrowLeft: [-20, 0],
        ArrowRight: [20, 0],
        ArrowUp: [0, -20],
        ArrowDown: [0, 20],
      };
      if (!vectors[event.key]) return;
      event.preventDefault();
      activeButton = event.target;
      point.x = Math.max(
        0,
        Math.min(activeButton.clientWidth, point.x + vectors[event.key][0]),
      );
      point.y = Math.max(
        0,
        Math.min(activeButton.clientHeight, point.y + vectors[event.key][1]),
      );
      draw();
    },
    signal,
  );
  listen(
    document,
    "wildora:gallery",
    () => {
      activeButton = null;
      touchReady = null;
    },
    signal,
  );
  listen(window, "resize", draw, signal);
}
