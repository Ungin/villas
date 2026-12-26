// node scripts/release.cjs 48    or    node scripts/release.cjs --check
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict");
process.chdir(path.resolve(__dirname, ".."));
const read = file => fs.readFileSync(file, "utf8");
const [number,flag,siteId,...extra] = process.argv.slice(2);
const check = number === "--check";
assert(number && !extra.length, "Expected N or --check, optionally --site ID");
if (flag) {
  assert((flag==="--israel" && !siteId) || (flag==="--site" && siteId),"Expected --site ID or --israel");
  const id = flag==="--israel" ? "israel" : siteId;
  const {release,receipt} = require("./site-release.cjs");
  if (check) {
    const profiles = require("../regions/profiles.json");
    assert(Object.hasOwn(profiles,id),"Unknown site");
    console.log(require("./build-site.cjs").verifyDirectory(path.join(__dirname,"..","dist",id),receipt(id,profiles[id])));
  } else console.log(release(process.cwd(),id,Number(number)));
  return;
}
const manifest = fs.existsSync("release.json") ? JSON.parse(read("release.json")) : {version:0};
const prior = manifest.version;
const israelPages = ["index.html","sites.html","timeline.html","villas.html","akko.html","beersheba.html"];

const version = check ? prior : Number(process.argv[2]);
assert(Number.isSafeInteger(version) && version > 0 && (check || version > prior),
       "Use --check or supply a release integer higher than " + prior);
const pages = fs.readdirSync(".").filter(p=>p.endsWith(".html") && read(p).includes('src="nav.js'));
assert(israelPages.every(p=>pages.includes(p)));
const profiles = require("../regions/profiles.json");
const {settings} = require("../engine/localization.cjs");
if (!check) require("./check-locales.cjs").check();
const results = new Map();
for (const file of pages) {
  const src = read(file);
  let html = src.replace(/<html lang="ru"(?: data-release="\d+")?>/, '<html lang="ru" data-release="'+version+'">');
  const region = html.match(/<body[^>]* data-region="([^"]+)"/)?.[1];
  assert(Object.hasOwn(profiles, region), file + " has no region profile");
  const locales = settings(profiles[region]);
  html = html.replace(/<body(?: data-locales="[^"]*")?/, '<body data-locales="'+locales+'"');
  if (!html.includes('src="engine/localization.js'))
    html = html.replace('<script src="nav.js','<script src="engine/localization.js"></script>\n  <script src="nav.js');
  assert(html.indexOf('src="engine/localization.js') < html.indexOf('src="nav.js'), file);
  if (!html.includes('src="release.js')) {
    html = html.replace("</head>", '  <script defer src="release.js"></script>\n</head>');
  }
  html = html.replace(/((?:src|href)="[\w.\/-]+\.(?:js|css))(?:\?v=[\d.]+)?"/g,
    (_,attr) => attr+"?v="+version+'"');
  assert(html.includes('data-release="'+version+'"') && html.includes('src="release.js?v='+version+'"'),file);
  assert.equal(html.split('src="release.js').length,2,file);
  for (const [,asset] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (!/^(?:https?:|data:|\/\/)/.test(asset) && /\.(css|js)(?:\?|$)/.test(asset))
      assert(asset.endsWith("?v="+version),file+" stale asset "+asset);
  }
  if(check)assert(html===src,file+" needs release stamping");
  results.set(file,html);
}
// Project the same catalogue into both indexes. A failed preflight must
// leave the old indexes and release markers together.
const {execFileSync} = require("node:child_process");
const generate = ["scripts/israel-indexes.cjs","--version",String(version)];
if(check)execFileSync(process.execPath,[...generate,"--check"],{stdio:"inherit"});
if (!check) {
  const previous=["home","timeline"].map(name=>{
    const file="regions/israel/"+name+"-index.js";
    return [file,fs.existsSync(file)?read(file):null];
  });
  try {
    execFileSync(process.execPath,generate,{stdio:"inherit"});
    const result=execFileSync(process.execPath,["research/israel/check.cjs","--json"],
      {encoding:"utf8",stdio:["ignore","pipe","inherit"]});
    const {audit,rendered}=JSON.parse(result);
    console.log("Catalogue verified",rendered,"card renderings,",audit.sharedPairs,"cross-reference pairs");
  } catch (error) {
    for(const [file,src] of previous) {
      if(src===null)fs.rmSync(file,{force:true});
      else fs.writeFileSync(file,src);
    }
    throw error;
  }
  for (const [file,html] of results) fs.writeFileSync(file,html);
  fs.writeFileSync("release.json", JSON.stringify({version})+"\n");
}
console.log("Atlas",version,"·",pages.length,"pages",check?"verified":"stamped");
