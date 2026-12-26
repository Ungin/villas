"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {localization:api}=require("../engine");
const profiles=require("../regions/profiles.json");
const {inventory}=require("../scripts/check-locales.cjs");
const {readFile}=require("../scripts/atlas-adapters.cjs");
const load=require("../research/israel/check-ui.cjs");

for(const [id,profile] of Object.entries(profiles)){
  test(id+" keeps every required language in QA, including those absent from the menu",()=>{
    const fields=inventory(id,profile);
    api.requireComplete(profile,fields);
    for (const tag of api.languages(profile)) {
      const expanded={...profile,activeLocales:[tag]};
      const hasDebt=Object.values(fields).some(row=>api.missing(profile,row).includes(tag));
      if(hasDebt)assert.throws(()=>api.requireComplete(expanded,fields),/Incomplete active/);
      else api.requireComplete(expanded,fields);
    }
  });

  test(id+" standalone language controls follow profile order and preserve the URL",async()=>{
    const tags=Object.keys(api.active(profile));
    const page=profile.site.pages[0];
    const {w,one,all,d,errors}=await load(page,"?lang=xx&q=sample#x",1280,
      {probe:true,navigationOnly:true,storage:false,omit:["regions/directory.js"]});
    try{
      assert.equal(d.body.dataset.locales,api.settings(profile));
      assert.equal(d.documentElement.lang,tags[0]);
      assert.deepEqual(all(".nav-lang button").map(b=>b.lang),tags);
      const button=one('.nav-lang [data-lang="'+tags.at(-1)+'"]');
      button.focus();
      button.click();
      assert.equal(d.activeElement,button);
      assert.equal(d.documentElement.lang,tags.at(-1));
      assert.equal(button.getAttribute("aria-pressed"),"true");
      assert.equal(w.location.hash,"#x");
      assert.equal(new URL(w.location.href).searchParams.get("q"),"sample");
      assert.equal(one(".nav-tabs a").href.includes("lang="+tags.at(-1)),true);
      w.history.pushState(null,"","?lang="+tags[0]+"#y");
      w.dispatchEvent(new w.PopStateEvent("popstate"));
      assert.equal(d.documentElement.lang,tags[0]);
      assert.equal(d.documentElement.dir,profile.locales[tags[0]]);
      assert.deepEqual(errors,[]);
    }finally{w.close();}
  });

  // Exercise the navigation vocabulary in isolation. No unavailable body
  // translations are exposed to visitors by these in-memory fixtures.
  test(id+" menu in every required language at narrow and wide widths",async()=>{
    const page=profile.site.pages[0];
    const tags=api.languages(profile);
    const expanded=api.settings({locales:profile.locales});
    const read=file=>file===page?readFile(file).replace(api.settings(profile),expanded):readFile(file);
    for(const width of [360,1280]){
      const {w,d,all,one,errors}=await load(page,"?lang="+tags[0]+"#place",width,
        {probe:true,navigationOnly:true,read});
      try{
        assert.deepEqual(all(".nm-lang").map(b=>b.lang),tags);
        for(const tag of tags){
          if(width===360)one("#nav-burger").click();
          const button=one((width===360?".nm-lang":".lang-btn")+'[data-lang="'+tag+'"]');
          button.click();
          assert.equal(w.VRNav.getLang(),tag);
          assert.equal(d.documentElement.lang,tag);
          assert.equal(d.documentElement.dir,profile.locales[tag]);
          assert.equal(w.location.hash,"#place");
          assert.equal(button.getAttribute("aria-pressed"),"true");
          assert(button.getAttribute("aria-label"));
          for(const el of all(".nav-tabs a,.region-txt,#nm-about,#skip-nav")) {
            assert(el.textContent.trim() && el.textContent!=="undefined");
            if(tag==="he") assert.match(el.textContent,/\p{Script=Hebrew}/u);
          }
          if(tag==="tr")assert.equal(one("#nav-burger").getAttribute("aria-label"),"Menü");
        }
        assert.deepEqual(errors,[]);
      }finally{w.close();}
    }
  });
}
