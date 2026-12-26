"use strict";

const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
const {site} = require("../engine");
const {build} = require("./site-inputs.cjs");
const {from,write,verifyDirectory} = require("./build-site.cjs");

function receipt(scope, profile) {
  const {version,build} = profile.site;
  return {scope,version,build};
}

// PR check against the first parent, including attempts to overwrite a receipt
// with different bytes under an already distributed version.
function compareReleases(before, after) {
  for (const [id,profile] of Object.entries(before)) {
    const old = profile.site, next = after[id]?.site;
    assert(next && next.version >= old.version, "Version went backwards: "+id);
    if (old.build !== next.build)
      assert(next.version > old.version, "Publish a new version of "+id);
  }
}

function checkSites(read, profiles) {
  for (const [id,profile] of Object.entries(profiles)) {
    const result = build(id,read,{profile});
    site.verify(result.files,receipt(id,profile));
  }
}

function release(root, id, version) {
  const pathToProfiles = path.join(root,"regions/profiles.json");
  const previous = fs.readFileSync(pathToProfiles,"utf8");
  const profiles = JSON.parse(previous);
  assert(Object.hasOwn(profiles,id),"Unknown site");
  const profile = profiles[id];
  assert(Number.isSafeInteger(version) && version>profile.site.version,"Increase the site version");
  assert(!process.env.SITE_ORIGIN,"Set site.origin in the profile for a release");
  if (id==="israel") {
    // Check the catalogue projections before replacing their version envelopes.
    execFileSync(process.execPath,["scripts/israel-indexes.cjs","--check"],{cwd:root,stdio:"inherit"});
  }
  profile.site.version = version;
  const result = build(id,from(root),{profile});
  profile.site.build = result.manifest.build;
  const expected = receipt(id,profile);
  site.verify(result.files,expected);
  // Write into the chosen directory only. A failed build cannot advance the
  // tracked profile. No root HTML, generated index or shared manifest is stamped.
  const dir = write(path.join(root,"dist"),result);
  verifyDirectory(dir,expected);
  const tmp = pathToProfiles+"."+process.pid+".tmp";
  try {
    assert.equal(fs.readFileSync(pathToProfiles,"utf8"),previous,"Profiles changed during build");
    fs.writeFileSync(tmp, JSON.stringify(profiles,null,2)+"\n",{flag:"wx"});
    fs.renameSync(tmp,pathToProfiles);
  } finally { fs.rmSync(tmp,{force:true}); }
  return result.manifest;
}
module.exports = {release,receipt,compareReleases,checkSites};
