import { mountDiscovery } from "./discovery.js";
import { mountFieldLens } from "./field-lens.js";
import { mountEnvironments, mountSound } from "./environment.js";

function mountRealm() {
  if (!window.Wildora) return;
  const controller = new AbortController();
  const { signal } = controller;
  const discovery = mountDiscovery(window.Wildora, signal);
  mountFieldLens(window.Wildora, signal);
  mountEnvironments(discovery, signal);
  mountSound(signal);
  window.addEventListener(
    "pagehide",
    (event) => {
      if (!event.persisted) controller.abort();
    },
    { signal },
  );
  document.documentElement.dataset.realmReady = "true";
}
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", mountRealm, { once: true });
else mountRealm();
