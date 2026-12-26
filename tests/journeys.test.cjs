"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {setTimeout:delay} = require("node:timers/promises");
const {JSDOM,VirtualConsole} = require("jsdom");
const {journey,serve,resources,prepare} = require("../scripts/journeys.cjs");
const {from} = require("../scripts/build-site.cjs");
const {build} = require("../scripts/site-inputs.cjs");
const {regions,plan,pages} = require("../checks/routes.js");
const labels = require("../checks/labels.js");
const read = from(require("node:path").join(__dirname,".."));

for (const region of regions) {
  test(region + " traverses an isolated HTTP origin and uses the shared modules",async () => {
    for (const [lang,width] of [["ru",390],["en",1280]]) {
      const report = await journey(region,{lang,width});
      assert.deepEqual(report.visited.sort(),[...pages[region]].sort());
      assert.equal(report.results.length,{israel:21,bodrum:14,pontus:8}[region]);
    }
  });
}

test("a missing map script or a sibling URL cannot produce a green run",async () => {
  const site = build("israel",read);
  site.files.delete("engine/map.js");
  await assert.rejects(journey("israel",{site}),/results.*Expected/);
  const bad = build("israel",read);
  bad.files.set("regions/israel/atlas.js",Buffer.concat([bad.files.get("regions/israel/atlas.js"),
    Buffer.from('\nwindow.addEventListener("load",()=>document.querySelector(".akko-entry").href="https://other.example/akko.html");')]));
  await assert.rejects(journey("israel",{site:bad}),/akko.*other.example/);
});

function combined() {
  const files = new Map();
  for (const region of regions) for (const file of build(region,read).files.keys()) files.set(file,read(file));
  for (const file of ["regions/directory.js","checks/index.html","checks/routes.js",
    "checks/screen.js","checks/labels.js","checks/screen.css"]) files.set(file,read(file));
  return files;
}
async function screen(t,query,width,files=combined()) {
  const host = await serve(files);
  t.after(() => host.close());
  const errors = [], vc = new VirtualConsole();
  vc.on("jsdomError",e => errors.push(e.detail?.stack || e.message));
  const dom = await JSDOM.fromURL(host.origin+"/checks/index.html?"+query,{
    runScripts:"dangerously",resources:resources(host,files,errors,width),
    virtualConsole:vc,pretendToBeVisual:true,beforeParse(w) {
      prepare(w,host,width);
      w.localStorage.setItem("vr_lang","en");
      const timeout = w.setTimeout.bind(w);
      // Shorten only the demonstration's reading pause, never the atlas timers.
      w.setTimeout = (fn,ms,...args) => timeout(fn,ms===1650?50:ms,...args);
    }
  });
  t.after(() => dom.window.close());
  const d = dom.window.document, el = id => d.getElementById(id);
  async function wait(predicate) {
    const until = Date.now()+60000;
    while (!predicate()) {
      assert.deepEqual(errors,[]);
      assert(Date.now()<until,d.body.dataset.state + " " + el("action").textContent);
      await delay(20);
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(host.missed,[]);
  }
  await wait(() => d.body?.dataset.state);
  const status = () => d.body.dataset.state;
  const report = () => JSON.parse(decodeURIComponent(el("report").href.split(",")[1]));
  return {d,el,wait,status,report};
}

test("live screen follows the combined site's real iframes and exports all results",async t => {
  const {d,el,wait,status,report} = await screen(t,"run=all&lang=ru",1120);
  await wait(() => ["passed","failed"].includes(status()));
  assert.equal(status(),"passed",el("action").textContent);
  assert.equal(d.querySelectorAll('[data-result="passed"]').length,43);
  assert.equal(d.defaultView.localStorage.getItem("vr_lang"),"en");
  assert.equal(report().steps.length,43);
  assert.equal(report().version,JSON.parse(read("release.json")).version);
  assert(report().steps.every(s=>s.passed && s.path.startsWith("/")));
});

test("pause, single step, stop, replay and language direction",async t => {
  for (const lang of ["ru","en","he","tr"]) for (const width of [390,1280]) {
    const {d,el,wait,status,report} = await screen(t,"lang="+lang,width);
    assert.equal(d.documentElement.dir,lang==="he"?"rtl":"ltr");
    assert.equal(d.documentElement.lang,lang);
    assert.equal(el("list").children.length,21);
    assert.equal(status(),"ready");
    el("play").click();
    el("play").click();
    await wait(() => !el("next").disabled);
    assert.equal(status(),"paused");
    el("next").click();
    await wait(() => !el("next").disabled || status()==="failed");
    assert.equal(status(),"paused",el("action").textContent);
    assert.equal(d.querySelector('progress').value,1);
    el("stop").click();
    assert.equal(report().status,"stopped");
    assert.equal(d.querySelector("iframe"),null);
    el("play").click();
    assert(el("report").hidden);
    el("stop").click();
    assert.equal(report().steps.length,0);
  }
});

test("invalid manifest is visible as a failed run without any passing steps",async t => {
  const files = combined();
  files.set("release.json",Buffer.from('{"version":false}'));
  const {status,report,wait} = await screen(t,"run=israel",390,files);
  await wait(()=>status()==="failed");
  assert.equal(report().error,"release.json");
  assert.deepEqual(report().steps,[]);
});

test("all journey labels have all four regional languages",() => {
  for (const row of Object.values(labels)) {
    assert.equal(row.length,4);
    assert(row.every(value => value.trim()));
  }
  for (const region of regions) for (const step of plan({region,lang:"ru"})) assert(labels[step.id],step.id);
});
