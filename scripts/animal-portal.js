import { records } from "../data/field-guide.js";
import { listen, reducedMotion } from "./utils.js";

export function mountAnimalPortal(api, signal) {
  const dialog = document.getElementById("lightbox");
  const toggle = document.getElementById("animal-portal-toggle");
  const panel = document.getElementById("animal-portal-panel");
  const environments = {
    Grassland: ["savanna", "assets/environments/savanna-1280.webp"],
    Rainforest: ["rainforest", "assets/cinematics/awakening-1280.webp"],
    Forest: ["rainforest", "assets/cinematics/awakening-1280.webp"],
    Woodland: ["woodland", "assets/fox-1280.webp"],
    Mountain: ["sky", "assets/environments/mountain-1280.webp"],
    Ocean: ["abyss", "assets/environments/ocean-1280.webp"],
  };
  let enabled = false;
  function refresh(id) {
    if (!id || !records[id]) return;
    const record = records[id];
    const [environment, image] = environments[record.habitat];
    dialog.dataset.habitat = environment;
    dialog.style.setProperty("--portal-environment", `url("${image}")`);
    document.getElementById("portal-habitat").textContent =
      `${record.name} / ${record.habitat} · Atmospheric interpretation`;
    const facts = document.getElementById("portal-facts");
    facts.replaceChildren();
    Object.entries(record.facts)
      .slice(0, 4)
      .forEach(([name, value]) => {
        const term = document.createElement("dt");
        term.textContent = name;
        const description = document.createElement("dd");
        description.textContent = value;
        facts.append(term, description);
      });
    const sources = document.getElementById("portal-sources");
    sources.replaceChildren();
    const note = document.createElement("p");
    note.textContent =
      record.caveat ||
      "Species-level reference notes; environment artwork is not the photograph’s capture location.";
    sources.append(note);
    record.sources.forEach((source) => {
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `${source.name} ↗`;
      sources.append(link);
    });
  }
  function setPortal(value) {
    enabled = value;
    dialog.classList.toggle("animal-portal", value);
    panel.hidden = !value;
    toggle.setAttribute("aria-pressed", String(value));
    toggle.setAttribute(
      "aria-label",
      `${value ? "Disable" : "Enable"} Animal Portal`,
    );
    refresh(api.currentPhoto?.id);
    if (value && !reducedMotion())
      panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 650 });
  }
  listen(toggle, "click", () => setPortal(!enabled), signal);
  listen(document, "wildora:view", (event) => refresh(event.detail.id), signal);
  listen(
    document.getElementById("guide-portal"),
    "click",
    (event) => {
      const id =
        document.querySelector('button[data-species][aria-pressed="true"]')
          ?.dataset.species || "lion";
      api.open(id, event.currentTarget);
      setPortal(true);
    },
    signal,
  );
  listen(dialog, "close", () => setPortal(false), signal);
}
