import { listen, safeRead, safeWrite, reducedMotion } from "./utils.js";

export function mountNavigation(signal) {
  const menu = document.getElementById("site-menu");
  const toggle = document.getElementById("menu-toggle");
  const closeButton = document.getElementById("menu-close");
  const quality = document.getElementById("quality-select");
  const motion = document.getElementById("motion-toggle");
  const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const initialLite = document.documentElement.dataset.rendering === "light";
  let pauseMotion = safeRead("wildora-motion-paused", false) === true;
  const savedQuality = safeRead("wildora-quality", "auto");
  quality.value = ["auto", "ultra", "balanced", "lite"].includes(savedQuality)
    ? savedQuality
    : "auto";
  function updateQuality() {
    const resolved =
      quality.value === "auto"
        ? initialLite || innerWidth <= 600 || navigator.connection?.saveData
          ? "lite"
          : "balanced"
        : quality.value;
    document.documentElement.dataset.quality = resolved;
    document.documentElement.dataset.rendering =
      resolved === "lite" ? "light" : "full";
    document.getElementById("quality-status").textContent =
      `${quality.value === "auto" ? "Automatic · " : ""}${resolved.charAt(0).toUpperCase() + resolved.slice(1)} effects`;
    safeWrite("wildora-quality", quality.value);
    document.dispatchEvent(
      new CustomEvent("wildora:quality", { detail: { quality: resolved } }),
    );
  }
  function updateMotion() {
    const paused = pauseMotion || systemMotion.matches;
    document.documentElement.dataset.motion = paused ? "paused" : "running";
    motion.textContent = systemMotion.matches
      ? "Reduced motion enabled"
      : pauseMotion
        ? "Resume ambient motion"
        : "Pause ambient motion";
    motion.disabled = systemMotion.matches;
    motion.setAttribute("aria-pressed", String(paused));
    document.dispatchEvent(new CustomEvent("wildora:motion"));
  }
  const lock = () =>
    document.body.classList.toggle(
      "modal-open",
      Boolean(document.querySelector("dialog[open]")),
    );
  function closeMenu(restore = true) {
    menu.close();
    toggle.setAttribute("aria-expanded", "false");
    lock();
    if (restore) toggle.focus({ preventScroll: true });
  }
  listen(
    toggle,
    "click",
    () => {
      if (document.querySelector("dialog[open]")) return;
      menu.showModal();
      toggle.setAttribute("aria-expanded", "true");
      lock();
      closeButton.focus();
      if (!reducedMotion())
        menu.querySelector(".menu-layout").animate(
          [
            { opacity: 0, transform: "translateY(16px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 600, easing: "ease-out" },
        );
    },
    signal,
  );
  listen(closeButton, "click", () => closeMenu(), signal);
  listen(
    menu,
    "cancel",
    (event) => {
      event.preventDefault();
      closeMenu();
    },
    signal,
  );
  listen(menu, "close", lock, signal);
  menu.querySelectorAll('a[href^="#"]').forEach((link) =>
    listen(
      link,
      "click",
      (event) => {
        event.preventDefault();
        const target = document.querySelector(link.hash);
        if (!target) return;
        if (link.dataset.menuCollection === "saved") {
          const select = document.getElementById("collection-filter");
          select.value = "saved";
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        closeMenu(false);
        target.scrollIntoView({
          behavior: reducedMotion() ? "instant" : "smooth",
        });
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        history.replaceState(null, "", link.hash);
      },
      signal,
    ),
  );
  listen(quality, "change", updateQuality, signal);
  listen(
    window,
    "resize",
    () => {
      if (quality.value === "auto") updateQuality();
    },
    signal,
  );
  listen(
    motion,
    "click",
    () => {
      pauseMotion = !pauseMotion;
      safeWrite("wildora-motion-paused", pauseMotion);
      updateMotion();
    },
    signal,
  );
  listen(systemMotion, "change", updateMotion, signal);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          menu.querySelectorAll('a[href^="#"]').forEach((link) => {
            if (
              link.hash === `#${entry.target.id}` &&
              !link.dataset.menuCollection
            )
              link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        }),
      { rootMargin: "-15% 0px -65% 0px" },
    );
    document
      .querySelectorAll("main > section")
      .forEach((section) => observer.observe(section));
    listen(signal, "abort", () => observer.disconnect(), undefined, {
      once: true,
    });
  }
  updateQuality();
  updateMotion();
}
