"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("../research/israel/check-ui.cjs");
const {project} = require("../scripts/atlas-adapters.cjs");
const profiles = require("../regions/profiles.json");
const {publications:api,localization} = require("../engine");

const decode = a => decodeURIComponent(a.getAttribute("href").split(",")[1]);
test("the shared RIS control has every required translation", () => {
  for (const profile of Object.values(profiles))
    assert.deepEqual(localization.missing(profile,api.downloadLabels),[]);
});

for (const [id,page] of [["israel","sites"],["bodrum","bodrum"],["pontus","pontus"]]) {
  test(page+" renders the same works, locators and RIS as the validated Node catalogue",async () => {
    const data=project(id), index=api.library(data);
    for (const [lang,width] of [["ru",390],["en",1280]]) {
      const {d,w,errors,run}=await load(page+".html","?lang="+lang,width,{probe:true});
      try {
        const sites=run(id==="israel"?"ARCH_SITES":"ATLAS.sites");
        const popup=run("popupHtml");
        const box=d.createElement("template");
        let exported=0;
        for (const site of sites) {
          const works=api.bibliography(index,site.id).filter(r=>!["guide","photo"].includes(r.role));
          box.innerHTML=popup(site);
          const links=box.content.querySelectorAll('a[download$=".ris"]');
          assert.equal(links.length,works.length?1:0,site.id);
          if (!works.length) continue;
          const [link]=links;
          assert.equal(link.download,site.id+".ris");
          assert.equal(link.textContent,api.downloadLabels[lang]);
          assert.equal(decode(link),api.ris(works),site.id);
          for (const row of works) {
            if (row.doi) assert(box.content.querySelector('a[href="'+api.doiUrl(row)+'"]'));
            if (row.ref) assert(box.content.textContent.includes(row.ref));
          }
          exported++;
        }
        assert(exported>0);
        if (id==="israel") {
          const rows=api.bibliography(index,"tel-ifshar");
          assert.equal(rows.length,1);
          assert.match(api.ris(rows),/^L2  - .*#page=18$/m);
        } else {
          const live=run("publicationIndex");
          for (const record of data.records) {
            if (!record.href) continue;
            const actual=live.resource(record.href);
            const expected=index.resource(record.href);
            for (const field of ["url","access","linkType","bytes","license","fullText"])
              assert.equal(actual[field],expected[field],field+" "+record.href);
          }
        }
        assert.deepEqual(errors,[]);
      } finally { w.close(); }
    }
  });
}

for (const name of ["akko","beersheba"]) {
  test(name+" collection exports only structured papers and explicit identifiers",async () => {
    const {one,errors,w,run}=await load(name+".html","?lang=en#bibliography",390,{probe:true});
    try {
      const rows=project("israel").records.filter(r=>r.collection===name && r.workTitle);
      const result=decode(one("#ak-ris"));
      assert.equal(run("AtlasCollection.ris()"),result);
      assert.equal(result,api.ris(rows));
      assert.equal(result.match(/^DO  - /gm).length,rows.filter(r=>r.doi).length);
      assert.equal((result.match(/^LA  - /gm)??[]).length,rows.flatMap(r=>r.languages).length);
      assert.deepEqual(errors,[]);
    } finally { w.close(); }
  });
}
