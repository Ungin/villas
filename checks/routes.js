"use strict";

// Shared by the live demonstration and the HTTP test. Only page navigation,
// DOM events and the resulting public DOM / URLs cross this boundary.
function createJourneys(extra = {}) {
  const regions = [...Object.keys(extra), "bodrum", "pontus"];
  const pages = {
    ...Object.fromEntries(Object.entries(extra).map(([id,config])=>[id,config.pages])),
    bodrum:["bodrum", "bodrum-timeline"], pontus:["pontus", "pontus-timeline"]
  };
  const check = (ok, reason) => { if (!ok) throw Error(reason); };
  function equal(value, expected) {
    check(value === expected, JSON.stringify(value) + " ≠ " + JSON.stringify(expected));
  }
  function plan({region, lang, version, origin, open, signal}) {
    check(regions.includes(region) && ["ru","en"].includes(lang), "region / lang");
    const steps = [];
    const add = (id, run) => steps.push({region, id, run});
    let doc;
    const all = selector => [...doc.querySelectorAll(selector)];
    function one(selector) {
      const el = doc.querySelector(selector);
      check(el, selector);
      return el;
    }
    const hash = () => doc.location.hash;
    const click = selector => one(selector).click();
    const enter = (value, selector = "#search") => {
      const input = one(selector);
      input.value = value;
      input.dispatchEvent(new doc.defaultView.Event("input", {bubbles:true}));
    };
    async function until(read, reason) {
      const end = Date.now() + 5500;
      while (!read()) {
        signal?.throwIfAborted();
        check(Date.now() < end, reason);
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }
    const cards = n => {equal(all(".site-card").length, n); return String(n);};
    async function go(target, name, locale = lang) {
      const url = new URL(target, origin);
      equal(url.origin, origin);
      check(pages[region].includes(name), name);
      equal(url.pathname, "/" + name + ".html");
      if (!url.searchParams.has("lang")) url.searchParams.set("lang",locale);
      equal(url.searchParams.get("lang"), locale);
      if (!url.searchParams.has("vr")) url.searchParams.set("vr", String(version));
      equal(url.searchParams.get("vr"), String(version));
      signal?.throwIfAborted();
      doc = await open(url, signal);
      equal(doc.location.origin, origin);
      equal(doc.location.pathname, url.pathname);
      equal(doc.body.dataset.region, region);
      equal(doc.documentElement.dataset.release, String(version));
      equal(doc.documentElement.lang, locale);
      return name + ".html";
    }
    const page = (name, part = "") => go(name + ".html" + part, name);
    const follow = (selector, name) => go(one(selector).href, name);
    function map(n) {
      one("#map.leaflet-container");
      one(".leaflet-marker-icon");
      one('.basemap-btn[aria-pressed="true"]');
      return cards(n);
    }
    function ris(selector, count) {
      const url = one(selector).getAttribute("href");
      check(url.startsWith("data:") && url.includes(","), selector);
      const rows = decodeURIComponent(url.slice(url.indexOf(",")+1)).trimEnd().split(/\r?\n\r?\n/);
      equal(rows.length, count);
      for (const row of rows) {
        check(/^TY  - [A-Z]+/.test(row) && /(?:^|\n)ER  -\s*$/.test(row) &&
          /^(TI|N1)  - .+/m.test(row), "RIS · " + selector);
      }
      return url;
    }
    const file = id => 'a[download="' + id + '.ris"]';
    async function opened(id) {
      await until(() => doc.querySelector(".leaflet-popup .popup-title") &&
        hash().split("&")[0] === "#site=" + id, id);
      one('.site-card.selected[data-id="' + id + '"]');
      return one(".leaflet-popup .popup-title").textContent.trim();
    }
    function switchLanguage(id, count) {
      const prev = hash(), before = ris(file(id),count);
      const other = lang === "ru" ? "en" : "ru";
      for (const tag of [other, lang]) {
        click('.lang-btn[data-lang="' + tag + '"]');
        equal(doc.documentElement.lang,tag);
        equal(hash(),prev);
        check(ris(file(id),count) === before,"RIS · " + tag);
      }
      return lang + " → " + other + " → " + lang + " · RIS × " + count;
    }
    function satellite() {
      all(".basemap-btn")[1].click();
      one("#map.map-base-sat");
      equal(all(".basemap-btn")[1].getAttribute("aria-pressed"),"true");
      return one(".basemap-btn.active").textContent;
    }
    function sidebar() {
      if (!one("#sidebar").classList.contains("open")) click("#sidebar-toggle");
    }
    if (extra[region]) {
      extra[region].steps({add,page,one,all,click,check,equal,follow,map,satellite,hash,sidebar,
        enter,cards,opened,switchLanguage,go,until,ris,file,getDocument:()=>doc});
    } else {
      const bodrum = region === "bodrum", id = bodrum ? "termera" : "pantikapaion";
      const total = bodrum ? 52 : 39;
      add("coast", async () => {await page(region); return map(total);});
      add("satellite", satellite);
      add("find", () => {
        sidebar();
        enter(bodrum ? "Termera" : "Пантикапей");
        one('.site-card[data-id="' + id + '"]');
        check(all(".site-card").length < total,"#search");
        return id;
      });
      add("card", async () => {
        click('.site-card[data-id="' + id + '"]');
        const name = await opened(id);
        ris(file(id),4);
        return name;
      });
      add("language", () => switchLanguage(id,4));
      add("deep", async () => {
        const link = doc.location.href;
        await go(link,region);
        const name = await opened(id);
        ris(file(id),4);
        return name;
      });
      add("era", async () => {
        await follow('.nav-tabs [data-nav="ptimeline"]',region+"-timeline");
        await follow('a[href$="#period=classical"]',region);
        equal(hash(),"#period=classical");
        const n = all(".site-card").length;
        check(n>0 && n<total,"#period=classical");
        return map(n);
      });
      if (bodrum) for (const [key,link,count] of [["hal","hal-plan",8],["termera","termera-west",12]]) {
        const paths = ".leaflet-overlay-pane svg path";
        add(key, async () => {
          await page(region,"#"+link);
          equal(hash(),"#"+link);
          equal(all(paths).length,count);
          check(one(".bd-method").textContent.trim().length>0,".bd-method");
          return link + " · " + count;
        });
        add("hide", () => {
          enter("40",".bd-opacity input");
          check(all(paths).some(el => Number(el.getAttribute("stroke-opacity")) === .4),"40%");
          click(".bd-compare button");
          equal(all(paths).length,0);
          return "40% → 0";
        });
        add("restore", () => {
          all(".bd-compare button")[1].click();
          equal(all(paths).length,count);
          equal(hash(),"#"+link);
          equal(one(".bd-opacity input").value,"40");
          return "0 → " + count;
        });
      }
    }
    add("malformed",async () => {
      const name = extra[region]?.map ?? region;
      await page(name,"#%E0%A4%A");
      return map(extra[region]?.total ?? {bodrum:52,pontus:39}[region]);
    });
    return steps;
  }
  return {regions, pages, plan};
}

// Only the development suite loads the additional regional scenarios.
const Journeys = createJourneys({
  israel:{
    pages:["index", "sites", "villas", "timeline", "akko", "beersheba"],
    map:"sites", total:162,
    steps({add,page,one,all,click,check,equal,follow,map,satellite,hash,sidebar,
        enter,cards,opened,switchLanguage,go,until,ris,file,getDocument}) {
      let akko, south, villas;
      add("home", async () => {
        await page("index");
        equal(all(".chapter").length,6);
        akko = one(".akko-entry").href;
        south = one(".beersheba-entry").href;
        return one("h1").textContent.trim();
      });
      add("facets", () => {
        click("#atlas-filter");
        check(one("#atlas-options").open,"#atlas-options");
        for (const [facet,value] of [["access","visit"],["type","mosaic"],["level","local"]]) {
          click('[data-filter="' + facet + '"] [data-value="' + value + '"]');
          equal(new URL(one("#show-results").href).searchParams.get(facet),value);
        }
        const label = one("#show-results").textContent.trim();
        check(label.endsWith("· 9"),label);
        return label;
      });
      add("results", async () => {
        await follow("#show-results","sites");
        one('.site-card[data-id="netanya-mosaic"]');
        return map(9);
      });
      add("satellite",satellite);
      add("allSites", async () => {
        await page("sites","#sharon");
        equal(hash(),"#sharon");
        return map(162);
      });
      add("partial", () => {sidebar(); enter("A-821"); return cards(0);});
      add("permit", () => {enter("A-8215"); return cards(9);});
      add("villa", async () => {
        click('.site-card[data-id="ibreika-villa"]');
        return opened("ibreika-villa");
      });
      add("source", () => {
        click('[data-il-panel="research"]');
        one('[data-il-content="research"]:not([hidden])');
        equal(all(".il-plan circle").length,7);
        const pdf = all("a.il-pdf").map(el => new URL(el.href));
        equal(pdf.map(p => p.hash).join(), "#page=8,#page=31");
        check(pdf.every(p => p.protocol === "https:" && p.hostname === "www.ariel.ac.il" &&
          p.pathname === pdf[0].pathname && p.pathname.endsWith(".pdf")), "PDF");
        villas = one('.leaflet-popup a[href*="villas.html"]').href;
        return "PDF · 8 / 31";
      });
      add("language", () => switchLanguage("ibreika-villa",2));
      add("oil", async () => {
        one('.il-plan svg a[data-il-id="ibreika-oil"]').dispatchEvent(
          new (getDocument().defaultView.MouseEvent)("click",{bubbles:true,cancelable:true}));
        const name = await opened("ibreika-oil");
        equal(hash(),"#site=ibreika-oil&q=A-8215");
        one('[data-il-content="research"]:not([hidden])');
        return name;
      });
      add("return", () => {
        click(".leaflet-popup-close-button");
        equal(hash(),"#sharon&q=A-8215");
        equal(one("#search").value,"A-8215");
        return cards(9);
      });
      add("villas", async () => {
        await go(villas,"villas");
        await until(() => getDocument().querySelector(".popup-title"), "ibreika-villa");
        equal(hash(),"#ibreika-villa");
        ris(file("ibreika-villa"),2);
        return map(42);
      });
      add("timeline", async () => {
        await follow('.nav-tabs [data-nav="timeline"]',"timeline");
        await follow('a[href$="#period=byzantine"]',"sites");
        equal(hash(),"#period=byzantine");
        return map(108);
      });
      for (const [key, site, ref, n, itemCount] of [
        ["akko","akko-quay","ref-akQuay",14,4],
        ["beersheba","bs-hankin","ref-bsOger",13,3]
      ]) {
        add(key, async () => {
          await go(key === "akko" ? akko : south,key);
          equal(all(".ak-record").length,7);
          equal(all(".ak-paper").length,n);
          equal(all("#ak-plan svg a").length,7);
          const anchor = one('#ak-plan svg a[href="#' + site + '"]');
          getDocument().location.hash = anchor.getAttribute("href");
          await until(() => hash()==="#"+site && one("#"+site).open,site);
          return one(".ak-hero h1").textContent.trim();
        });
        add(key+"RIS", async () => {
          click("#" + site + ' a[href="#' + ref + '"]');
          await until(() => hash()==="#"+ref && !one("#bibliography").hidden,ref);
          equal(hash(),"#" + ref);
          check(!one("#bibliography").hidden,ref);
          one("#" + ref + ' a[href="#' + site + '"]');
          ris("#ak-ris",n);
          return "RIS × " + n;
        });
        add(key+"Map", async () => {
          click("#" + ref + ' a[href="#' + site + '"]');
          await until(() => hash()==="#"+site && one("#"+site).open,site);
          await follow("#" + site + " .ak-locator a","sites");
          const title = await opened(site);
          click('[data-il-panel="research"]');
          ris(file(site),itemCount);
          return title + " · RIS × " + itemCount;
        });
      }
    }
  }
});
if (typeof module === "object" && module.exports) module.exports = {...Journeys,createJourneys};
