"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const engine = require("../engine");
const profiles = require("../regions/profiles.json");

// Describe the starting points, never maintain a second list of API methods.
const topics = {
  site:["Сборка сайта","strata"],
  localization:["Языки и направление письма","languages"],
  archaeology:["Периодизация и классификация","chronology"],
  subjects:["Связи объектов и находок","overlays"],
  evidence:["Проверка утверждений","evidence"],
  publications:["Библиография, доступ и RIS","publication-runtime"],
  timeline:["Шкала эпох и подборки","timelines"],
  map:["Карты и выборки","map-runtime"],
  overlay:["Привязка планов","overlays"],
  card:["Карточки","cards"]
};

function modules(api=engine) {
  return Object.entries(api).filter(([key])=>key!=="version").map(([name,entry])=>{
    const [title,anchor] = topics[name] ?? [name,"strata"];
    const methods = Object.keys(entry).filter(key=>typeof entry[key]==="function");
    return {name,title,anchor,methods};
  });
}

function inspect(region) {
  if (region!=null) assert(/^[a-z][a-z0-9-]*$/.test(region),"Expected a region ID");
  const lines = ["Strata "+engine.version+" · engine/index.cjs"];
  if (region==null) {
    lines.push("Регионы с профилем · "+Object.keys(profiles).join(", "));
  } else if (Object.hasOwn(profiles,region)) {
    const profile = profiles[region];
    lines.push(region+" · regions/profiles.json · v"+profile.site.version,
      "Языки профиля · "+engine.localization.languages(profile).join(", "),
      "Активны · "+Object.keys(engine.localization.active(profile)).join(", "),
      "Страницы · "+profile.site.pages.join(", "));
    if (profile.lastYearCE!=null) lines.push("Включительный предел н. э. · "+profile.lastYearCE);
  } else {
    lines.push(region+" · Профиля пока нет. Сначала определи территорию, языки, хронологию и данные.",
      "Пример проектирования · docs/decisions/0013-strata-first.md");
  }
  lines.push("", "Доступные функции пакета · проверь применимость по контракту и тестам в engine/test/");
  for (const {name,title,anchor,methods} of modules()) {
    lines.push("",title+" · ARCHITECTURE.md#"+anchor);
    let line = "";
    for (const method of methods) {
      const ref = name+"."+method;
      if (line && line.length+ref.length+2>90) {lines.push(line); line="";}
      line += (line?"  ":"")+ref;
    }
    if (line) lines.push(line);
  }
  lines.push("", "Как выбрать механизм и предложить расширение · AGENTS.md#strata",
    "История предложений · npm run strata -- --proposals");
  return lines.join("\n");
}

function proposals(dir=path.resolve(__dirname,"../changes")) {
  const lines = ["История предложений из планов · актуальность сверяй с кодом и решениями в docs/decisions/"];
  for (const file of fs.readdirSync(dir).filter(f=>f.endsWith(".json")).sort()) {
    const plan = JSON.parse(fs.readFileSync(path.join(dir,file),"utf8"));
    const idea = plan.strata?.proposal;
    if (!idea) continue;
    lines.push("", "changes/"+file+" · "+plan.regions.join(", "),
      "Наблюдение · "+idea.need,"Предложение · "+idea.change,"Проверка · "+idea.test);
  }
  if (lines.length===1) lines.push("Предложений пока нет.");
  return lines.join("\n");
}

function validateStrata(record) {
  const hint = " · см. AGENTS.md#strata";
  const text = value => typeof value==="string" && value.trim().length>0;
  assert(record && Array.isArray(record.use),"Missing strata.use"+hint);
  for (const key of Object.keys(record))
    assert(["use","local","proposal"].includes(key),"Unexpected strata."+key+hint);
  const known = new Set(modules().flatMap(({name,methods})=>methods.map(method=>name+"."+method)));
  for (const ref of record.use)
    assert(known.has(ref),"Unknown Strata function "+JSON.stringify(ref)+" · npm run strata");
  assert.equal(new Set(record.use).size,record.use.length,"Duplicate strata.use"+hint);
  assert(text(record.local),"Explain strata.local"+hint);
  if (Object.hasOwn(record,"proposal")) {
    for (const key of ["need","change","test"])
      assert(text(record.proposal?.[key]),"Missing strata.proposal."+key+hint);
  }
}

if (require.main===module) {
  const [arg,...extra] = process.argv.slice(2);
  assert(!extra.length,"Usage: npm run strata -- [region | --proposals]");
  console.log(arg==="--proposals" ? proposals() : inspect(arg));
}

module.exports = {modules,inspect,proposals,validateStrata};
