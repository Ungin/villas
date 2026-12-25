"use strict";

const fs = require("node:fs");
const {inspectPdf, openCache, decide} = require("../engine/publications/index.cjs");

function run([command, input, source, ...extra]) {
  if (!extra.length && command === "inspect" && input && !source)
    return inspectPdf(fs.readFileSync(input));
  if (!extra.length && command === "purge" && input && !source) {
    openCache().purge(input);
    return {purged:input};
  }
  if (!extra.length && input && ((command === "put" && source) || (command === "status" && !source))) {
    const resource = JSON.parse(fs.readFileSync(input, "utf8"));
    const allowed = decide(resource, {scope:"private-research", asOf:new Date().toISOString().slice(0,10)});
    if (!allowed.cache) throw Error(allowed.reason);
    const cache = openCache();
    if (command === "put") return cache.put(resource, fs.readFileSync(source));
    const hit = cache.get(resource);
    return {cached:!!hit, sha256:resource.sha256, bytes:hit?.bytes.length ?? null};
  }
  throw Error("Expected inspect <pdf> | put <resource.json> <pdf> | status <resource.json> | purge <sha256>");
}

if (require.main === module) console.log(JSON.stringify(run(process.argv.slice(2))));
