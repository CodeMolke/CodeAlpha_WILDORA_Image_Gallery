import { records } from "../data/field-guide.js";
import { listen, safeRead, safeWrite, reducedMotion } from "./utils.js";

export function mountDiscovery(api, signal) {
  const grid = document.getElementById("gallery-grid");
  const habitat = document.getElementById("habitat-filter");
  const continent = document.getElementById("continent-filter");
  const collection = document.getElementById("collection-filter");
  const recentValue = safeRead("wildora-recent", []);
  let recent = Array.isArray(recentValue)
    ? recentValue.filter((id) => records[id]).slice(0, 8)
    : [];
  let spatialIndex = 0;
  let selectedSpecies = "lion";
  const options = (select, values) => {
    [...new Set(values)]
      .sort()
      .forEach((value) => select.add(new Option(value, value)));
  };
  options(
    habitat,
    Object.values(records).map((record) => record.habitat),
  );
  options(
    continent,
    Object.values(records).flatMap((record) => record.continents),
  );
  const isExtraFilter = () =>
    habitat.value !== "All" ||
    continent.value !== "All" ||
    collection.value !== "all";
  const predicate = (photo) => {
    const record = records[photo.id];
    return (
      (habitat.value === "All" || record.habitat === habitat.value) &&
      (continent.value === "All" ||
        record.continents.includes(continent.value)) &&
      (collection.value !== "recent" || recent.includes(photo.id)) &&
      (collection.value !== "saved" || api.saved.has(photo.id))
    );
  };
  [habitat, continent, collection].forEach((select) =>
    listen(select, "change", () => api.setPredicate(predicate), signal),
  );
  listen(
    document,
    "wildora:reset",
    () => {
      habitat.value = "All";
      continent.value = "All";
      collection.value = "all";
    },
    signal,
  );
  listen(
    document,
    "wildora:gallery",
    () => {
      if (isExtraFilter()) document.getElementById("clear").hidden = false;
      grid.classList.toggle("discovery-filtered", isExtraFilter());
      spatialIndex = 0;
    },
    signal,
  );
  listen(
    document,
    "wildora:saved",
    () => {
      if (collection.value === "saved") api.refresh();
    },
    signal,
  );
  listen(
    document.getElementById("surprise"),
    "click",
    (event) => {
      const choices = api.filtered;
      if (!choices.length) {
        api.notify("No encounters match. Reset your filters to explore again.");
        return;
      }
      const others = choices.filter(
        (photo) => photo.id !== api.currentPhoto?.id,
      );
      const pool = others.length ? others : choices;
      const index = Math.floor(Math.random() * pool.length);
      api.open(pool[index].id, event.currentTarget);
    },
    signal,
  );

  document.querySelectorAll("button[data-mode]").forEach((button) =>
    listen(
      button,
      "click",
      () => {
        const mode = button.dataset.mode;
        document
          .querySelectorAll("button[data-mode]")
          .forEach((item) =>
            item.setAttribute("aria-pressed", String(item === button)),
          );
        grid.dataset.mode = mode;
        api.setVision(mode === "vision");
        document.getElementById("spatial-controls").hidden = mode !== "spatial";
        grid.tabIndex = mode === "spatial" ? 0 : -1;
        grid.setAttribute(
          "aria-label",
          mode === "spatial"
            ? "Spatial gallery. Use arrow controls to move between frames."
            : "Wildlife photographs",
        );
        if (mode === "spatial") {
          document.getElementById("spatial-status").textContent =
            reducedMotion()
              ? "Accessible flat exhibition. Use the arrows or swipe."
              : "Move between frames in virtual depth.";
          grid.scrollLeft = 0;
        }
        if (mode === "expedition")
          document.getElementById("expedition").scrollIntoView({
            behavior: reducedMotion() ? "instant" : "smooth",
          });
      },
      signal,
    ),
  );
  listen(
    document.getElementById("spatial-depth"),
    "input",
    (event) =>
      grid.style.setProperty("--spatial-depth", `${event.target.value}px`),
    signal,
  );
  const moveSpatial = (delta) => {
    const cards = [...grid.children];
    if (!cards.length) return;
    spatialIndex = Math.max(
      0,
      Math.min(cards.length - 1, spatialIndex + delta),
    );
    cards[spatialIndex].scrollIntoView({
      behavior: reducedMotion() ? "instant" : "smooth",
      inline: "center",
      block: "nearest",
    });
  };
  listen(
    document.getElementById("spatial-prev"),
    "click",
    () => moveSpatial(-1),
    signal,
  );
  listen(
    document.getElementById("spatial-next"),
    "click",
    () => moveSpatial(1),
    signal,
  );
  listen(
    grid,
    "keydown",
    (event) => {
      if (event.target !== grid || grid.dataset.mode !== "spatial") return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        moveSpatial(event.key === "ArrowLeft" ? -1 : 1);
      }
    },
    signal,
  );

  function showSpecies(id) {
    selectedSpecies = id;
    const record = records[id];
    const photo = api.photos.find((item) => item.id === id);
    document.getElementById("species-image").src = `assets/${id}-1280.webp`;
    document.getElementById("species-image").alt =
      `${record.name}, photographed by ${photo.credit}`;
    document.getElementById("species-classification").textContent =
      `${photo.category} / ${record.habitat} · Photography: ${photo.credit}`;
    document.getElementById("species-name").textContent = record.name;
    document.getElementById("species-scientific").textContent =
      record.scientific;
    const facts = document.getElementById("species-facts");
    facts.replaceChildren();
    Object.entries(record.facts).forEach(([key, value]) => {
      const term = document.createElement("dt");
      term.textContent = key;
      const description = document.createElement("dd");
      description.textContent = value;
      facts.append(term, description);
    });
    document.getElementById("species-caveat").textContent =
      record.caveat ||
      "Species-level reference notes. No subspecies or capture coordinates are inferred.";
    const sources = document.getElementById("species-sources");
    sources.replaceChildren();
    record.sources.forEach((source) => {
      const link = document.createElement("a");
      link.href = source.url;
      link.textContent = `${source.name} ↗`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      sources.append(link);
    });
    const date = document.createElement("small");
    date.textContent = record.sources.length
      ? "REFERENCES CHECKED / 20 DECEMBER 2026"
      : "CATALOGUE NOTES / SPECIES NOT VERIFIED";
    sources.append(date);
    document
      .querySelectorAll("[data-species]")
      .forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.species === id),
        ),
      );
  }
  api.photos.forEach((photo) => {
    const button = document.createElement("button");
    button.dataset.species = photo.id;
    button.textContent = records[photo.id].name;
    listen(button, "click", () => showSpecies(photo.id), signal);
    document.getElementById("species-tabs").append(button);
  });
  listen(
    document.getElementById("guide-photo"),
    "click",
    (event) => api.open(selectedSpecies, event.currentTarget),
    signal,
  );
  function relatedPhotos(id) {
    const current = api.photos.find((photo) => photo.id === id);
    const choices = api.photos
      .filter((photo) => photo.id !== id)
      .sort((a, b) => {
        const score = (photo) =>
          (photo.category === current.category ? 2 : 0) +
          (records[photo.id].habitat === records[id].habitat ? 1 : 0);
        return score(b) - score(a);
      })
      .slice(0, 2);
    const container = document.getElementById("related-photos");
    container.replaceChildren();
    const label = document.createElement("span");
    label.textContent = "CONTINUE YOUR DISCOVERY";
    container.append(label);
    choices.forEach((photo) => {
      const button = document.createElement("button");
      button.textContent = `${photo.animal} ↗`;
      listen(button, "click", () => api.open(photo.id, button), signal);
      container.append(button);
    });
  }
  listen(
    document,
    "wildora:view",
    (event) => {
      const id = event.detail.id;
      recent = [id, ...recent.filter((item) => item !== id)].slice(0, 8);
      safeWrite("wildora-recent", recent);
      relatedPhotos(id);
    },
    signal,
  );
  showSpecies("lion");
  api.setPredicate(predicate);
  return {
    filterHabitat(value) {
      habitat.value = value;
      continent.value = "All";
      collection.value = "all";
      api.setPredicate(predicate);
      document
        .getElementById("gallery")
        .scrollIntoView({ behavior: reducedMotion() ? "instant" : "smooth" });
    },
  };
}
