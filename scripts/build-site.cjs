"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {build} = require("./site-inputs.cjs");

function from(root) {
  const base = fs.realpathSync(root);
  return file => {
    const full = path.join(base, file);
    assert(full.startsWith(base + path.sep) && fs.realpathSync(full) === full, "Invalid site input " + file);
    return fs.readFileSync(full);
  };
}

function write(root, result) {
  const {files, manifest} = result;
  fs.mkdirSync(root,{recursive:true});
  assert(!fs.lstatSync(root).isSymbolicLink(), "Unsafe output directory");
  const target = path.join(root,manifest.scope);
  const stage = fs.mkdtempSync(path.join(root, "." + manifest.scope + "-"));
  try {
    for (const [file, bytes] of files) {
      const output = path.join(stage,file);
      fs.mkdirSync(path.dirname(output),{recursive:true});
      fs.writeFileSync(output,bytes,{flag:"wx"});
    }
    if (fs.existsSync(target)) {
      assert(!fs.lstatSync(target).isSymbolicLink(), "Unsafe target");
      const old = JSON.parse(from(target)("release.json"));
      assert(old.scope === manifest.scope && old.build, "Refusing to replace an unrelated directory");
      const previous = stage + "-previous";
      fs.renameSync(target,previous);
      try {
        fs.renameSync(stage,target);
      } catch (error) {
        fs.renameSync(previous,target);
        throw error;
      }
      fs.rmSync(previous,{recursive:true});
    } else fs.renameSync(stage,target);
  } finally {
    fs.rmSync(stage,{force:true,recursive:true});
  }
  return target;
}

function verifyDirectory(directory, expected) {
  const read = from(directory);
  const files = new Map();
  for (const entry of fs.readdirSync(directory,{recursive:true,withFileTypes:true})) {
    assert(!entry.isSymbolicLink(),"Unexpected link");
    if (entry.isDirectory()) continue;
    assert(entry.isFile(),"Unexpected archive entry");
    const file = path.relative(directory,path.join(entry.parentPath,entry.name));
    files.set(file.split(path.sep).join("/"),read(file));
  }
  return require("../engine").site.verify(files,expected);
}

if (require.main === module) {
  const [id,...extra] = process.argv.slice(2);
  assert(id && !extra.length, "Usage: npm run build:site -- <site>");
  const root = path.resolve(__dirname,"..");
  const result = build(id,from(root),{origin:process.env.SITE_ORIGIN});
  const {version,build:hash} = require("../regions/profiles.json")[id].site;
  // An origin override is an explicit preview and has different metadata.
  const preview = Boolean(process.env.SITE_ORIGIN);
  const expected = !preview && hash ? {scope:id,version,build:hash} : result.manifest;
  require("../engine").site.verify(result.files,expected);
  const target = write(path.join(root,"dist",preview?"preview":""),result);
  verifyDirectory(target,expected);
  console.log(JSON.stringify({...result.manifest,files:result.files.size,target}));
}

module.exports = {from,write,verifyDirectory};
