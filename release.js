// Shared by all static pages, independent of Leaflet, the language and the map data.
(() => {
  "use strict";
  const here = Number(document.documentElement.dataset.release);
  if (!Number.isSafeInteger(here) || here < 1 || !/^https?:$/.test(location.protocol)) return;
  let busy = false, leaving = false, last = -Infinity;

  async function check() {
    const now = Date.now();
    if (document.hidden || busy || leaving || now - last < 3000) return;
    busy = true;
    last = now;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 8000);
    try {
      // A shared minute key avoids a long-lived upstream response without a unique URL per visitor.
      const url = new URL("release.json", location.href);
      url.searchParams.set("m", String(Math.floor(now / 60000)));
      const res = await fetch(url, {cache:"no-store", credentials:"omit", signal:abort.signal});
      if (!res.ok) return;
      const {version,scope} = await res.json();
      if (scope==="israel" && document.body?.dataset.region && document.body.dataset.region!=="israel") return;
      if (!Number.isSafeInteger(version) || version <= here || document.hidden) return;
      // Keep the live language, hash (region/site/period) and any other query parameters.
      // If an edge has the manifest before the HTML, never cycle on the same release.
      const target = new URL(location.href);
      if (target.searchParams.get("vr") === String(version)) return;
      target.searchParams.set("vr", String(version));
      target.searchParams.delete("v");
      leaving = true;
      location.replace(target.href);
    } catch {
      // The local copy still works offline and during a partial deployment.
    } finally {
      clearTimeout(timer);
      busy = false;
    }
  }
  addEventListener("pageshow", e => {
    if (e.persisted) { leaving = false; last = -Infinity; }
    check();
  });
  document.addEventListener("visibilitychange", check);
  check();
})();
