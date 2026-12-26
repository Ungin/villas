"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {card} = require("../engine");
const {load} = require("../scripts/atlas-adapters.cjs");
const page = require("../research/israel/check-ui.cjs");

test("each view keeps its identity, coordinates, chronology, text, links and independent scores", () => {
  const ids = new Set();
  for (const region of ["israel","bodrum","pontus"]) {
    const data=load(region);
    for (const [view,rows] of [["atlas",data.atlas ?? data.sites], ["villas",data.villas ?? []]]) {
      for (const row of rows) {
        const key=[region,view,row.id].join("/");
        assert(!ids.has(key),key);
        ids.add(key);
        for (const lang of ["ru","en"]) {
          const item=card.model(row,{region,view,lang});
          assert.equal(item.key,key);
          assert.equal(item.title,row.name[lang]);
          assert.equal(item.description,row.desc[lang]);
          assert.deepEqual(Array.from(item.coords),Array.from(row.coords));
          assert.deepEqual(Array.from(item.links,l=>l.url),Array.from(row.links,l=>l.url));
          assert.equal(item.chronology.label,(row.period ?? row.periodText)[lang]);
          assert.deepEqual(item.chronology.periods,Array.from(row.periods ?? []));
          assert.equal(item.chronology.main,row.mainPeriod ?? null);
          assert.equal(item.ratings.significance,row.significance ?? null);
          assert.equal(item.ratings.panorama,row.view ?? null);
          assert.equal(item.classification.kind,row.type ?? null);
        }
      }
    }
  }
});

test("the Israeli adapter keeps editorial scope, tags and access separate from the villa view",async () => {
  const {w,run,errors}=await page("sites.html","?lang=en",390,{probe:true});
  try {
    const {ILCards,ILRecords,ILGuide,ARCH_SITES}=run("({ILCards,ILRecords,ILGuide,ARCH_SITES})");
    for (const row of ARCH_SITES) {
      const model=ILCards.model(row,"en",true);
      const record=ILRecords.byId.get(row.id);
      assert.deepEqual(model.classification.topics,record.type);
      assert.equal(model.classification.scope,record.scope);
      assert.equal(model.classification.level,record.level);
      assert.equal(model.access.code,ILGuide.entry(row).access);
      assert.equal(model.ratings.panorama,null);
    }
    const other=ILCards.model(ARCH_SITES[0],"en",false);
    assert.equal(other.classification.scope,null);
    assert.equal(other.access.code,null);
    assert.deepEqual(errors,[]);
  } finally { w.close(); }
});
