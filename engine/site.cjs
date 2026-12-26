"use strict";

const assert = require("node:assert/strict");
const {createHash} = require("node:crypto");
const {active} = require("./localization.cjs");
const {version:engine} = require("./package.json");

const digest = value => createHash("sha256").update(value).digest("hex");
function publicPath(name) {
  assert(typeof name === "string" &&
    /^(?:[a-z0-9][a-z0-9_-]*\/)*[a-z0-9][a-z0-9_-]*\.(?:html|css|js|jpg|jpeg|png|webp|avif|svg|woff2)$/.test(name),
    "Invalid public path: " + name);
}

// A site can read only its declared inputs. No repository, DOM or network access.
// The adapter controls how the declared inputs become public bytes.
function assemble({id, profile, version, home, pages, assets, read, transform = (_, bytes) => bytes}) {
  assert(typeof id === "string" && /^[a-z][a-z0-9-]*$/.test(id), "Invalid site");
  assert(Number.isSafeInteger(version) && version > 0, "Invalid version");
  const activeLocales = Object.keys(active(profile));
  assert(Array.isArray(pages) && pages.includes(home) && Array.isArray(assets), "Missing entry");
  assert(home === "index.html" || !pages.includes("index.html"), "Ambiguous entry");
  const allowed = new Set([...pages, ...assets]);
  assert.equal(allowed.size, pages.length + assets.length, "Duplicate site input");
  for (const name of allowed) {
    publicPath(name);
    assert.equal(name.endsWith(".html"), pages.includes(name), "Invalid page: " + name);
  }
  const files = new Map();
  const hashes = [];
  for (const name of [...allowed].sort()) {
    const bytes = Buffer.from(transform(name, read(name), {version, id}));
    assert(bytes.length > 0, "Empty file: " + name);
    files.set(name, bytes);
    hashes.push([name, digest(bytes)]);
  }
  if (home !== "index.html") files.set("index.html", files.get(home));
  const manifest = {scope:id, version, engine, home, locales:profile.locales, activeLocales,
    build:digest(JSON.stringify([id, version, engine, home, profile.locales, activeLocales, hashes]))};
  files.set("release.json", Buffer.from(JSON.stringify(manifest) + "\n"));
  return {manifest, files};
}

// The expected build comes from a trusted profile/receipt outside the archive.
// Do not trust an archive's own manifest as evidence of what was released.
function verify(files, expected) {
  assert(files instanceof Map && files.has("release.json"), "Missing manifest");
  const raw = files.get("release.json");
  const {scope,version,engine:producer,home,locales,activeLocales,build} = JSON.parse(raw);
  assert(expected && scope === expected.scope && version === expected.version &&
    build === expected.build, "Wrong site, release or build");
  const metadata = {scope,version,engine:producer,home,locales,activeLocales,build};
  assert(Buffer.from(raw).equals(Buffer.from(JSON.stringify(metadata)+"\n")), "Unexpected manifest");
  assert(files.has(home) && files.has("index.html"), "Missing entry");
  assert(Buffer.from(files.get("index.html")).equals(Buffer.from(files.get(home))), "Entry copy differs");
  const hashes = [];
  for (const name of [...files.keys()].sort()) {
    if (name === "release.json" || (name === "index.html" && home !== name)) continue;
    publicPath(name);
    hashes.push([name, digest(files.get(name))]);
  }
  assert.equal(digest(JSON.stringify([scope,version,producer,home,locales,activeLocales,hashes])),
    build, "Site bytes differ from release");
  return metadata;
}

module.exports = {assemble, verify};
