"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {execFileSync} = require("node:child_process");
const root = path.resolve(__dirname,"..");
const read = file => fs.readFileSync(path.join(root,file),"utf8");
const {inspect,modules,proposals,validateStrata} = require("../scripts/strata.cjs");
const {validateNew} = require("../scripts/check-change.cjs");
const profiles = require("../regions/profiles.json");
const engine = require("../engine");
const original = require("../changes/strata-first.json");
const command = arg => execFileSync(process.execPath,[path.join(root,"scripts/strata.cjs"),arg],
  {cwd:root,encoding:"utf8"});
const verify = plan => validateNew(plan,plan.id,plan.base,plan.files);

test("discovery reads the actual public API and links each module to a contract",()=>{
  const api = inspect(), docs = read("ARCHITECTURE.md");
  assert(api.includes(engine.version));
  for (const {name,anchor,methods} of modules()) {
    assert(docs.includes('<a id="'+anchor+'">'),name);
    assert(api.includes("ARCHITECTURE.md#"+anchor));
    for (const method of methods) {
      assert.equal(typeof engine[name][method],"function");
      assert(api.includes(name+"."+method));
    }
  }
  assert.deepEqual(modules({version:"test",future:{custom(){},constant:5}})[0].methods,["custom"]);
  assert.match(api,/timeline\.project/);
  assert.match(api,/map\.fragment/);
  assert.match(api,/AGENTS\.md#strata/);
});

test("regional discovery works before registration and reads each current profile independently",()=>{
  const before = read("regions/profiles.json");
  const unknown = command("prospective-region");
  assert(unknown.includes("Профиля пока нет"));
  assert(unknown.includes("timeline.view"));
  assert(!unknown.includes("1000"));
  for(const [region,profile] of Object.entries(profiles)) {
    const output = inspect(region);
    assert(output.includes("v"+profile.site.version));
    assert(output.includes(Object.keys(engine.localization.active(profile)).join(", ")));
    assert(output.includes(profile.site.pages.join(", ")));
    assert.equal(output.includes("Включительный предел"),profile.lastYearCE!=null);
  }
  assert.throws(()=>inspect("../regions"));
  assert.equal(read("regions/profiles.json"),before);
});

test("both documented Bali examples are valid and only the second proposes new behaviour",()=>{
  const doc = read("docs/decisions/0013-strata-first.md");
  const examples = [...doc.matchAll(/```json\n([\s\S]*?)\n```/g)].map(m=>JSON.parse(m[1]).strata);
  assert.equal(examples.length,2);
  for (const example of examples) validateStrata(example);
  assert(!examples[0].proposal);
  assert(examples[1].proposal.test);
});

test("a regional change may reuse a contract or explain a local decision without inventing a gap",()=>{
  assert.deepEqual(verify(original),[]);
  const item=structuredClone(original);
  item.strata={use:["timeline.project"],local:"Отбор примеров задаёт регион."};
  assert.deepEqual(verify(item),[]);
  item.strata={use:[],local:"Исправление опечатки в полевом дневнике."};
  assert.deepEqual(verify(item),[]);
  delete item.strata;
  assert.throws(()=>verify(item),/Missing strata/);
});

test("unknown exports, constants, empty explanations and incomplete ideas do not pass as API review",()=>{
  for (const use of [["timeline.fake"],["map.constructor"],["timeline.defaultLimit"],
    ["map.markers","map.markers"],["site"],"map.markers"]) {
    assert.throws(()=>validateStrata({use,local:"Локальные подписи."}));
  }
  assert.throws(()=>validateStrata({use:[],local:"  "}),/strata.local/);
  assert.throws(()=>validateStrata({...original.strata,proposals:[]}),/Unexpected/);
  for(const key of ["need","change","test"]) {
    const item=structuredClone(original);
    item.strata.proposal[key]=" ";
    assert.throws(()=>verify(item),new RegExp("proposal\\."+key));
  }
});

test("an unregistered region can submit only a proposal, never a site, records or release notes",()=>{
  const plan = {...structuredClone(original),id:"example",regions:["prospective-region"],
    files:["changes/example.json"],public:{}};
  assert.deepEqual(verify(plan),[]);
  for(const change of [
    p=>delete p.strata.proposal, p=>p.files.push("engine/map.js"),
    p=>p.files.push("regions/prospective-region/region.js"),
    p=>p.objects.added.push("new:site"), p=>p.objects.changed.push("new:site"),
    p=>p.objects.removed.push("new:site"), p=>p.public.note="release",
    p=>p.regions=["../invalid"],p=>p.regions=["israel"]
  ]){
    const altered=structuredClone(plan);
    change(altered);
    assert.throws(()=>verify(altered));
  }
  assert.throws(()=>validateNew(plan,plan.id,plan.base,[...plan.files,"extra.js"]),/outside/);
});

test("history finds actual proposals and skips old plans without rewriting them",()=>{
  const old = read("changes/atlas-001.json");
  const output = command("--proposals");
  assert.equal(output,proposals()+"\n");
  assert(output.includes("changes/strata-first.json"));
  assert(!output.includes("changes/atlas-001.json"));
  for (const value of Object.values(original.strata.proposal)) assert(output.includes(value));
  assert.equal(read("changes/atlas-001.json"),old);
});
