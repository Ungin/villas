"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const assert = require("node:assert/strict");
const {createHash, randomUUID} = require("node:crypto");
const {decide, authorizedCopy} = require("./access.cjs");

function inspectPdf(bytes) {
  assert(Buffer.isBuffer(bytes) && bytes.subarray(0,5).toString("ascii") === "%PDF-", "Expected PDF header");
  return {kind:"pdf", bytes:bytes.length, sha256:createHash("sha256").update(bytes).digest("hex")};
}

// Store content only. Grant decisions must come from the current editorial record.
// This is a private research cache, never a public directory or a network client.
function openCache({root = path.join(os.homedir(), ".cache", "villae-romanae", "pdf"),
                    today = () => new Date().toISOString().slice(0,10)} = {}) {
  // Protect the package and the consumer checkout, including a nested invocation.
  const projects = new Set([path.dirname(__dirname)]);
  for (const start of [path.dirname(__dirname), process.cwd()]) {
    for (let here = start; here !== path.dirname(here); here = path.dirname(here)) {
      if (fs.existsSync(path.join(here, "package.json"))) projects.add(here);
      if (fs.existsSync(path.join(here, ".git"))) {
        projects.add(here);
        break;
      }
    }
  }
  function outside(dir) {
    for (const project of projects) {
      const rel = path.relative(project, dir);
      assert(rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel), "Cache inside the project");
    }
  }
  assert(path.isAbsolute(root), "Expected an absolute private cache path");
  outside(path.resolve(root));
  fs.mkdirSync(root, {recursive:true, mode:0o700});
  const dir = fs.realpathSync(root);
  outside(dir);
  assert((fs.statSync(dir).mode & 0o077) === 0, "Private cache directory required");

  function filename(sha256) {
    assert(typeof sha256 === "string" && /^[a-f0-9]{64}$/.test(sha256), "Invalid cache key");
    return path.join(dir, sha256 + ".pdf");
  }
  function request(file) {
    const use = {scope:"private-research", asOf:today()};
    const decision = decide(file, use);
    if (!decision.cache) throw Error(decision.reason);
    return use;
  }
  function put(file, bytes) {
    const copy = authorizedCopy(file, request(file), bytes);
    const info = inspectPdf(copy.bytes);
    const dest = filename(copy.sha256);
    const temp = path.join(dir, randomUUID() + ".tmp");
    try {
      fs.writeFileSync(temp, copy.bytes, {flag:"wx", mode:0o600});
      fs.renameSync(temp, dest);
    } finally {
      fs.rmSync(temp, {force:true});
    }
    return info;
  }
  function get(file) {
    const use = request(file);
    const name = filename(file.sha256);
    let fd;
    try {
      fd = fs.openSync(name, fs.constants.O_RDONLY | fs.constants.O_NOFOLLOW);
      const stat = fs.fstatSync(fd);
      assert(stat.isFile() && stat.size === file.bytes, "content-mismatch");
      const copy = authorizedCopy(file, use, fs.readFileSync(fd));
      inspectPdf(copy.bytes);
      return copy;
    } catch (err) {
      if (err.code === "ENOENT") return null;
      throw err;
    } finally {
      if (fd !== undefined) fs.closeSync(fd);
    }
  }
  function purge(sha256) {
    fs.rmSync(filename(sha256), {force:true});
  }
  return {put, get, purge};
}

module.exports = {openCache, inspectPdf};
