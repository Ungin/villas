"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const {bundle}=require("../scripts/hayapo.cjs");
const {hebrewJourney}=require("../scripts/hayapo-check.cjs");
const load=require("../research/israel/check-ui.cjs");
const preview=bundle(true);
const files=new Map(preview.files);
for(const [name,bytes] of preview.files)if(name.startsWith("localized/he/"))files.set(name.slice(13),bytes);

test("isolated Hebrew preview renders every record without empty labels",async()=>{
  assert.equal(preview.name,"hayapo-he");
  assert.equal(preview.settings.preview,"hayapo-he.villae-romanae.com");
  assert.deepEqual(require("../regions/profiles.json").israel.activeLocales,["ru","en"]);
  for(const [page,rows,n] of [["sites","ARCH_SITES",162],["villas","SITES",42]]){
    const {w,run,errors}=await load(page+".html","?lang=he",390,{probe:true,read:name=>files.get(name).toString()});
    try{
      const items=run(rows+".map(s=>[s.id,s.name.he,ILHebrew."+(page==="sites"?"summary":"date")+"(s),popupHtml(s)])");
      assert.equal(items.length,n);
      for(const [id,name,body,html] of items){
        assert.match(name,/[א-ת]/,id);
        assert.match(body,/[א-ת]/,id);
        assert.doesNotMatch(html,/undefined|\[object Object\]|>null</,id);
        assert.match(html,/data-full="ru"/,id);
        assert.match(html,/data-full="en"/,id);
      }
      assert.deepEqual(errors,[]);
    }finally{w.close()}
  }
});
for(const width of [390,1280])test("Hebrew HTTP journey at "+width+"px",async()=>{
  const report=await hebrewJourney(files,width);
  assert.equal(report.visited.length,6);
});
