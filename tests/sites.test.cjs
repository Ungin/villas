"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const {execFileSync} = require("node:child_process");
const vm = require("node:vm");
const {JSDOM} = require("jsdom");
const profiles = require("../regions/profiles.json");
const {project} = require("../scripts/atlas-adapters.cjs");
const {build,inputs} = require("../scripts/site-inputs.cjs");
const {from,write} = require("../scripts/build-site.cjs");
const load = require("../research/israel/check-ui.cjs");

const root = path.resolve(__dirname,"..");
const source = from(root);
const ids = Object.keys(profiles);
function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),"strata-"));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  return dir;
}
const text = read => file => read(file).toString("utf8");

for (const id of ids) {
  const profile = profiles[id];
  test(id + " builds from a clean checkout containing only its own inputs", t => {
    const dir = sandbox(t);
    const {pages,assets,descriptors} = inputs(id,profile);
    for (const file of ["engine","scripts/build-site.cjs","scripts/site-inputs.cjs",...pages,...assets,...descriptors]) {
      if (file.startsWith("regions/")) assert(file.startsWith("regions/" + id + "/"));
      fs.cpSync(path.join(root,file),path.join(dir,file),{recursive:true});
    }
    fs.writeFileSync(path.join(dir,"regions/profiles.json"),JSON.stringify({[id]:profile}));
    execFileSync(process.execPath,["scripts/build-site.cjs",id],{cwd:dir,
      env:{...process.env,NODE_PATH:path.join(root,"node_modules"),SITE_ORIGIN:""}});
    const output = path.join(dir,"dist",id);
    const read = from(output);
    const result = build(id,source);
    assert.equal(fs.readdirSync(output,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).length,result.files.size);
    for (const [name,bytes] of result.files) assert(read(name).equals(bytes),name);
    assert.deepEqual(fs.readdirSync(path.join(output,"regions")),[id]);
    assert(!fs.existsSync(path.join(output,"regions/directory.js")));
    assert.deepEqual(read("index.html"),read(pages[0]));
    // Match every card, citation, locator, image annotation and claim, not just totals.
    assert.equal(JSON.stringify(project(id,text(read))),JSON.stringify(project(id)));
    for (const file of pages) {
      const html = text(read)(file);
      assert(!html.includes("villae-romanae.com") && !html.includes("regions/directory.js"));
      for (const other of ids.filter(k => k !== id)) {
        assert(!html.includes("regions/" + other + "/"));
        for (const page of profiles[other].site.pages)
          if (page !== "index.html") assert(!html.includes('href="' + page),page);
      }
    }
  });

  test(id + " standalone pages boot with local links and no region switcher", async () => {
    const {files,manifest} = build(id,source);
    const read = name => files.get(name).toString("utf8");
    for (const page of new Set(["index.html",...profile.site.pages])) {
      if (page === "latest/index.html") continue;
      const {w,d,errors,one,all,run} = await load(page,"?lang=en",384,{probe:true,read});
      try {
        assert.deepEqual(errors, [], page);
        assert.equal(w.VRNav.region(),id);
        assert.equal(w.VRNav.getLang(),"en");
        assert.equal(all(".region-btn,.nm-region,.nav-region,.nm-regions").length,0);
        assert.equal(d.documentElement.dataset.release,String(manifest.version));
        for (const link of all(".site-nav a,.nav-menu a")) {
          const url = new URL(link.href);
          assert(files.has(url.pathname.slice(1)),link.href);
          assert.equal(url.searchParams.get("lang"),"en");
        }
        if (d.body.dataset.page === "psites") {
          assert.equal(run("visibleSites().length"),project(id).sites.length);
          assert(!one("#count").textContent.includes("undefined"));
        } else if (d.body.dataset.page === "ptimeline") {
          assert.equal(one("#tl-title").textContent,run("ATLAS.timelineText.en.title"));
          assert.equal(!!one("#p-scythians"),id === "pontus");
          for (const a of all("#tl-stream a")) assert(files.has(new URL(a.href).pathname.slice(1)));
        }
        w.VRNav.setLang("ru");
        await new Promise(resolve => setImmediate(resolve)); // Let mutation observers finish before teardown.
        assert.equal(w.VRNav.getLang(),"ru");
        assert.equal(all(".region-btn,.nm-region").length,0);
        assert.deepEqual(errors,[],page);
      } finally { w.close(); }
    }
  });
}

test("combined edition retains regional links on desktop and mobile",async () => {
  for (const id of ids) {
    const {w,all,errors} = await load(profiles[id].site.pages[0],"?lang=ru",1280,
      {navigationOnly:true,probe:true});
    try {
      assert.deepEqual(errors,[]);
      assert.equal(w.VRNav.region(),id);
      for (const key of ids) {
        const buttons = all('button[data-region="' + key + '"]');
        assert.equal(buttons.length,2);
        assert.equal(w.VRDirectory[key].home,profiles[key].site.pages[0]);
        for (const lang of ["ru","en"]) {
          w.VRNav.setLang(lang);
          for (const b of buttons) {
            assert.equal(b.querySelector(".region-txt").textContent,w.VRDirectory[key][lang]);
            assert.equal(b.getAttribute("aria-pressed"),String(key === id));
          }
        }
      }
    } finally { w.close(); }
  }
});

test("site version and canonical origin are independent, including generated indexes",t => {
  const dist = sandbox(t);
  const previous = build("bodrum",source);
  const sibling = write(dist,previous);
  const profile = structuredClone(profiles.israel);
  const version = ++profile.site.version;
  const origin = "https://example.org";
  const current = build("israel",source,{profile,origin});
  write(dist,build("israel",source));
  const read = text(from(write(dist,current)));
  assert.deepEqual(from(sibling)("release.json"),previous.files.get("release.json"));
  assert.equal(JSON.parse(read("release.json")).version,version);
  for (const page of profile.site.pages) {
    const dom = new JSDOM(read(page));
    try {
      const doc = dom.window.document;
      for (const node of doc.querySelectorAll("script[src],link[rel=stylesheet]")) {
        const url = new URL(node.src || node.href,origin);
        if (url.origin === origin) assert.equal(url.searchParams.get("v"),String(version));
      }
    } finally {dom.window.close();}
  }
  assert(read("akko.html").includes(origin + "/akko.html"));
  assert(read("latest/index.html").includes(origin + "/"));
  for (const name of ["home","timeline"]) {
    const file = "regions/israel/" + name + "-index.js";
    const index = src => JSON.parse(vm.runInNewContext(src + "\nJSON.stringify(IL_" + name.toUpperCase() + "_INDEX)"));
    assert.deepEqual(index(read(file)),{...index(text(source)(file)),version});
  }
});

test("invalid profile, unsafe files and undeclared dependencies fail closed",t => {
  assert.throws(()=>build("../",source),/Unknown site/);
  assert.throws(()=>build("bodrum",source,{origin:"https://example.org/path"}),/origin/);
  const dir = sandbox(t);
  fs.symlinkSync(path.join(root,"nav.js"),path.join(dir,"nav.js"));
  assert.throws(()=>from(dir)("nav.js"),/Invalid site input/);
  assert.throws(()=>build("israel",f=>f === "index.html" ?
    text(source)(f) + '<script src="regions/bodrum/region.js"></script>' : source(f)),/Unlisted/);
  assert.throws(()=>build("pontus",f=>source(f === "pontus.html" ? "bodrum.html" : f)),/Wrong page/);
});
