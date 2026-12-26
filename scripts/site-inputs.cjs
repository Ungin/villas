"use strict";
const assert = require("node:assert/strict");
const {JSDOM} = require("jsdom");
const {site,localization} = require("../engine");
const profiles = require("../regions/profiles.json");

// Ownership of legacy files still served at root URLs. Region files are always
// resolved under the chosen site's own directory, never by scanning the repo.
const shared = ["styles.css","engine/localization.js","nav.js","release.js","engine/map.js","engine/timeline.js","engine/card.js","engine/publications/runtime.js"];
const coastal = ["pontus.js","pontus-timeline.js"];
const legacy = {
  israel:["app.js","data.js","periods.js","sites-data.js","sites.js","timeline.js"],
  bodrum:[...coastal,"engine/subjects.js","engine/overlay.js"], pontus:coastal
};
const original = "https://villae-romanae.com";
function inputs(id, profile) {
  assert(Object.hasOwn(profiles, id), "Unknown site");
  const {pages, assets, version} = profile.site;
  for (const file of assets) assert(!file.includes("/"), "Expected local asset name");
  const local = assets.map(file => "regions/" + id + "/" + file);
  return {id, profile, version, home:pages[0], pages,
    assets:[...shared, ...(legacy[id] ?? []), ...local]};
}

function page(name, bytes, options, origin) {
  const {id, version, pages, assets} = options;
  const dom = new JSDOM(bytes.toString("utf8"), {url:original + "/" + name});
  try {
    const doc = dom.window.document;
    if (name !== "latest/index.html") {
      assert.equal(doc.body.dataset.region, id, "Wrong page owner: " + name);
      doc.documentElement.dataset.release = version;
      doc.body.dataset.locales = localization.settings(options.profile);
      for (const script of doc.querySelectorAll("script[src]"))
        if (new URL(script.src).pathname === "/regions/directory.js") script.remove();
    }
    // Do not advertise the combined site as the canonical URL of a new host.
    for (const el of doc.querySelectorAll('meta[property^="og:"], link[rel="canonical"]')) {
      const key = el.localName === "meta" ? "content" : "href";
      const value = el.getAttribute(key);
      if (value?.startsWith(original + "/")) {
        if (origin) el.setAttribute(key, origin + value.slice(original.length));
        else el.remove();
      }
    }
    for (const el of doc.querySelectorAll("[href],[src]")) {
      const key = el.hasAttribute("src") ? "src" : "href";
      const raw = el.getAttribute(key);
      const url = new URL(raw, doc.URL);
      if (url.origin !== original) continue;
      const path = url.pathname.slice(1) || "index.html";
      assert(pages.includes(path) || assets.includes(path) || path === "index.html",
        "Unlisted local reference: " + name + " -> " + raw);
      if (/\.(css|js)$/.test(path)) {
        url.searchParams.set("v",version);
        el.setAttribute(key, path + url.search + url.hash);
      } else if (raw.startsWith(original + "/")) {
        el.setAttribute(key, url.pathname + url.search + url.hash);
      }
    }
    return dom.serialize();
  } finally {
    dom.window.close();
  }
}

function build(id, read, {profile = profiles[id], origin} = {}) {
  const plan = inputs(id, profile);
  if (origin) {
    const url = new URL(origin);
    assert(url.protocol === "https:" && url.origin === origin, "Expected HTTPS origin without path");
  }
  return site.assemble({...plan, read, transform(name, bytes) {
    if (name.endsWith(".html")) return page(name,bytes,plan,origin);
    if (/^regions\/israel\/(home|timeline)-index\.js$/.test(name)) {
      // Generated index schema is tied to the legacy entry points. Retain all
      // serialized records and change only the envelope's numeric release.
      const source = bytes.toString("utf8");
      const header = /^(const IL_(?:HOME|TIMELINE)_INDEX = \{"version":)\d+,/m;
      assert(header.test(source),"Unexpected index schema");
      return source.replace(header, (_,prefix) => prefix + plan.version + ",");
    }
    return bytes;
  }});
}

module.exports = {inputs, build};
