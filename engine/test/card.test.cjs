"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const {card, publications} = require("..");

const context = {region:"example",view:"survey",lang:"he"};
const row = {id:"sample-1",name:{he:"כותרת"},desc:{he:"<טקסט> & \"x\""},
  coords:[0,-5],links:[{label:"Source",url:"https://example.org/#a"}]};

test("a new region supplies its own vocabulary, languages and editorial decisions", () => {
  const topics=["test"], data={...row,periods:["phase"],mainPeriod:"phase",view:0};
  const model=card.model(data,{...context,topics,kind:"object",scope:"group",level:"detail"});
  assert.equal(model.key,"example/survey/sample-1");
  assert.notEqual(card.model(row,{...context,view:"other"}).key,model.key);
  assert.equal(model.classification.scope,"group");
  assert.equal(model.classification.kind,"object");
  assert.deepEqual(model.ratings,{significance:null,panorama:0});
  assert.deepEqual(model.access,{code:null,note:null});
  assert.equal(card.period(model),"");
  assert.equal(card.note(model.viewNote),"");
  assert.equal(card.download(model,[],publications),"");
  assert.match(card.download(model,[{ref:"Record"}],publications),/הורדת הביבליוגרפיה/);
  assert.equal(card.description(model),'<p class="popup-desc">&lt;טקסט&gt; &amp; &quot;x&quot;</p>');
  model.coords.pop();
  model.links[0].label="changed";
  model.classification.topics.pop();
  model.chronology.periods.pop();
  assert.deepEqual(row.coords,[0,-5]);
  assert.equal(row.links[0].label,"Source");
  assert.equal(topics.length,1);
  assert.deepEqual(data.periods,["phase"]);
});

test("missing text, out-of-range public points and unsafe URLs are rejected", () => {
  for (const override of [{coords:[91,0]},{coords:[0,-181]},{coords:[0,NaN]},{coords:[0]},
    {id:"../other"},{name:{en:"Title"}},{desc:{he:" "}}, {period:{en:"Date"}},
    {links:[{label:"x",url:"javascript:void(0)"}]}, {links:[{label:"",url:"https://example.org"}]}])
    assert.throws(()=>card.model({...row,...override},context));
  const model=card.model(row,context);
  for (const url of ["data:,x","file:///test","https://user@example.org/"])
    assert.throws(()=>card.heading(model,url));
  assert.match(card.heading(model,'https://example.org/?a="x"'),/a=&quot;x&quot;/);
  assert.match(card.heading(model),/>כותרת<\/h3>/);
});
