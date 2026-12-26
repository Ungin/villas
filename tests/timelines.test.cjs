"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const {build} = require("../scripts/site-inputs.cjs");
const {load,readFile} = require("../scripts/atlas-adapters.cjs");
const page = require("../research/israel/check-ui.cjs");

const targets = [
  ["israel","timeline.html","sites.html",14],
  ["bodrum","bodrum-timeline.html","bodrum.html",9],
  ["pontus","pontus-timeline.html","pontus.html",7]
];

for (const [region,source,map,count] of targets) {
  test(region + " timeline preserves local details and every count opens the exact map selection", async () => {
    const data = load(region);
    const periods = Array.from(data.periods), sites = Array.from(data.atlas ?? data.sites);
    const {files,manifest} = build(region,readFile);
    const read = name => files.get(name).toString("utf8");
    assert.equal(count,periods.length);
    const version = String(manifest.version);
    assert(files.get("engine/timeline.js").equals(Buffer.from(readFile("engine/timeline.js"))));
    for (const [lang,width] of [["ru",390],["en",1280]]) {
      const other = lang==="ru" ? "en" : "ru";
      const env = await page(source,"?lang="+other,width,{probe:true,read,storage:false});
      const {one,all,w,errors} = env;
      try {
        assert.deepEqual(errors,[]);
        assert.equal(all('script[src^="engine/timeline.js?"]').length,1);
        const order = () => all("#tl-stream article").map(a=>a.id);
        const before = order();
        if (region==="israel") one("#tl-choose").value="byzantine";
        one('.lang-btn[data-lang="'+lang+'"]').click();
        assert.deepEqual(order(),before);
        assert.deepEqual(before.filter(id=>id!=="p-scythians"),periods.map(p=>"p-"+p.id));
        if (region==="israel") {
          assert.equal(periods.at(-1).end,1000);
          assert.equal(one("#tl-choose").value,"byzantine");
          assert(!one('script[src*="sites-data"]'));
          assert(one('#tl-horizon a[href$="#sharon"]'));
          assert(one('.tl-he[lang="he"][dir="rtl"]'));
        } else if (region==="bodrum") {
          assert(one("#p-undated"));
          assert(!one("#p-scythians"));
          assert.equal(all("#reading li").length,data.reading.length);
        } else {
          assert.equal(one("#p-pre-greek").nextElementSibling.id,"p-scythians");
          assert.equal(all("#p-scythians .tl-site-link").length,5);
          assert(one("#tl-horizon").textContent.includes(data.horizon.name[lang]));
          assert.equal(all("#p-late-antique .tl-site-link").length,0);
        }
        for (const a of all('#tl-stream a[href*="#site="],#tl-stream a[href*="#period="]')) {
          const url = new URL(a.href);
          assert.equal(url.pathname,"/"+map);
          assert.equal(url.searchParams.get("lang"),lang);
          assert.equal(url.searchParams.get("vr"),version);
          if (url.hash.startsWith("#site=")) assert(sites.some(s=>s.id===url.hash.slice(6)));
          else assert(periods.some(p=>p.id===url.hash.slice(8)));
        }

        for (const p of periods) {
          const article = one("#p-"+p.id);
          assert.equal(article.querySelector(".tl-dates").textContent,p.dateText[lang]);
          assert.equal(article.querySelector(".tl-name").firstChild.textContent,p.name[lang]);
          assert.equal(article.querySelector(".tl-blurb").textContent,p.blurb[lang]);
          assert.deepEqual([...article.querySelectorAll(".tl-chip")].map(el=>el.textContent),
            Array.from(p.cultures?.[lang] ?? []));
          const main = sites.filter(s=>s.mainPeriod===p.id);
          const shown = [...article.querySelectorAll('.tl-site-link[href*="#site="]')];
          const ids = shown.map(a=>a.hash.slice(6));
          assert.equal(new Set(ids).size,Math.min(main.length,8));
          if (region!=="israel") assert.deepEqual(ids,main.slice(0,8).map(s=>s.id));
          for (const a of shown) {
            const site = main.find(s=>s.id===a.hash.slice(6));
            assert.equal(a.textContent,site.name[lang]);
          }
          const expected = sites.filter(s=>s.periods.includes(p.id)).map(s=>s.id).sort();
          const button = article.querySelector(".tl-map-btn"), url = new URL(button.href);
          assert.equal(url.hash,"#period="+p.id);
          assert(button.textContent.endsWith(" · "+expected.length+" →"));
          const more = article.querySelector('.tl-site-link[href*="#period="]');
          if (more) {
            assert.equal(more.href,button.href);
            assert.equal(Number(more.textContent.match(/\d+/)[0]),expected.length-ids.length);
          }
          // Follow the actual link with no shared state or saved language.
          const result = await page(map,url.search+url.hash,width,{probe:true,read,storage:false});
          try {
            assert.deepEqual(result.errors,[]);
            assert.equal(result.d.documentElement.lang,lang);
            assert.deepEqual(result.all(".site-card").map(card=>card.dataset.id).sort(),expected,region+" "+p.id);
          } finally {result.w.close();}
        }
        assert.deepEqual(errors,[]);
      } finally {w.close();}
    }
  });
}

test("Israel rejects a mismatched index and keeps a working route to the map",async () => {
  for (const [key,value] of [["region","pontus"],["version",1]]) {
    const read = name => name==="regions/israel/timeline-index.js" ?
      readFile(name)+"\nIL_TIMELINE_INDEX."+key+"="+JSON.stringify(value)+";" : readFile(name);
    const {w,one,errors} = await page("timeline.html","?lang=en",390,{probe:true,read});
    try {
      assert.deepEqual(errors,[]);
      assert(!one("#tl-warning").hidden);
      assert(one("#tl-stream").hidden);
      const link = new URL(one("#tl-failure a").href);
      assert.equal(link.pathname,"/sites.html");
      assert.equal(link.searchParams.get("lang"),"en");
      assert.equal(link.searchParams.get("vr"),w.document.documentElement.dataset.release);
    } finally {w.close();}
  }
});
