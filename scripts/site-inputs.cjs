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
  const config = profile.site.presentation;
  if (config) assert(/^[a-z][a-z0-9-]*\.json$/.test(config),"Invalid presentation descriptor");
  return {id, profile, version, home:pages[0], pages,
    descriptors:config ? ["regions/"+id+"/"+config] : [],
    assets:[...shared, ...(legacy[id] ?? []), ...local]};
}

// The descriptor is a build input, never a public file. All client-visible
// values must be included in the verified HTML or in declared assets.
function present(doc, name, plan, origin) {
  const {id, profile, presentation:settings} = plan;
  const {brand} = profile.site;
  const entry = settings.pages[name];
  assert(entry && origin && brand,"Incomplete edition: " + name);
  localization.requireComplete({locales:profile.locales}, {
    title:entry.title, description:entry.description, locale:settings.locale
  });
  const canonical = doc.querySelector('link[rel="canonical"]').href;
  const langs = Object.keys(localization.active(profile));
  const edition = {};
  for (const lang of langs) {
    const url = new URL(canonical);
    if (lang !== langs[0]) url.searchParams.set("lang",lang);
    edition[lang] = {title:entry.title[lang]+" · "+brand, description:entry.description[lang],
      locale:settings.locale[lang],url:url.href};
    const link = doc.createElement("link");
    Object.assign(link,{rel:"alternate",hreflang:lang,href:url.href});
    doc.head.append(link);
  }
  doc.body.dataset.edition = JSON.stringify(edition);
  const first = edition[langs[0]];
  doc.documentElement.lang = langs[0];
  doc.documentElement.dir = profile.locales[langs[0]];
  doc.title = first.title;
  doc.querySelector('meta[name="description"]').content = first.description;
  const meta = (key,value) => {
    const tag = doc.querySelector('meta[property="og:'+key+'"]') || doc.createElement("meta");
    tag.setAttribute("property","og:"+key);
    tag.content = value;
    doc.head.append(tag);
  };
  for (const [key,value] of Object.entries(first)) meta(key,value);
  if (!doc.querySelector('meta[property="og:type"]')) meta("type","website");
  const local = file => {
    const path = "regions/"+id+"/"+file;
    assert(plan.assets.includes(path),"Unlisted presentation asset: "+path);
    return path;
  };
  if (entry.image) meta("image",origin+"/"+local(entry.image));
  assert(settings.icon.startsWith("data:image/"));
  doc.querySelector('link[rel="icon"]').href = settings.icon;
  for (const logo of doc.querySelectorAll(".nav-logo")) {
    const text = doc.createElement("span");
    text.textContent = brand;
    logo.replaceChildren(text);
    logo.href = "index.html";
  }
  const style = doc.createElement("link");
  style.rel = "stylesheet";
  style.href = local(settings.stylesheet);
  doc.head.append(style);
  const script = doc.createElement("script");
  script.src = local(settings.script);
  doc.body.append(script);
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
    const brand = options.profile.site.brand;
    if (brand) {
      doc.documentElement.dataset.brand = brand;
      const title = value => value.replace(/Villae\s+Romanae/gi,()=>brand);
      doc.title = title(doc.title);
      for (const logo of doc.querySelectorAll(".nav-logo")) {
        logo.setAttribute("aria-label",brand);
        const wordmark = logo.querySelector("span");
        if (wordmark) wordmark.textContent = brand;
      }
      for (const meta of doc.querySelectorAll('meta[property="og:title"]'))
        meta.content = title(meta.content);
      const siteName = doc.querySelector('meta[property="og:site_name"]') || doc.createElement("meta");
      siteName.setAttribute("property","og:site_name");
      siteName.content = brand;
      doc.head.append(siteName);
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
    if (origin) {
      const canonical = doc.querySelector('link[rel="canonical"]') || doc.createElement("link");
      canonical.rel = "canonical";
      canonical.href = origin + (name === pages[0] || name === "latest/index.html" ? "/" : "/"+name);
      doc.head.append(canonical);
      if (name !== "latest/index.html") {
        const og = doc.querySelector('meta[property="og:url"]') || doc.createElement("meta");
        og.setAttribute("property","og:url");
        og.content = canonical.href;
        doc.head.append(og);
      }
    }
    if (options.presentation && name !== "latest/index.html") present(doc,name,options,origin);
    for (const el of doc.querySelectorAll("[href],[src]")) {
      if (el.rel === "alternate" && el.hreflang) continue;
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
  // Standalone editions can enable reviewed languages before the legacy portal.
  if (profile?.site?.activeLocales) profile = {...profile, activeLocales:profile.site.activeLocales};
  const plan = inputs(id, profile);
  if (plan.descriptors.length) plan.presentation = JSON.parse(read(plan.descriptors[0]));
  origin = origin || profile.site.origin;
  if (Object.hasOwn(profile.site,"brand")) {
    const name = profile.site.brand;
    assert(typeof name==="string" && name.trim() && name.trim()===name && !/[\u0000-\u001f]/.test(name),"Invalid brand");
  }
  if (origin != null) {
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
