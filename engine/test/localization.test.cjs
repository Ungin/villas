"use strict";
const assert=require("node:assert/strict");
const test=require("node:test");
const api=require("../localization.cjs");

test("a new region declares both supported and released languages",()=>{
  const profile={locales:{ar:"rtl","pt-BR":"ltr",fr:"ltr"},activeLocales:["pt-BR","ar"]};
  const languages=api.parse(api.settings(profile));
  assert.deepEqual(languages,{"pt-BR":"ltr",ar:"rtl"});
  const {choose,apply}=api.selector(languages);
  assert.equal(choose("fr",null),"pt-BR");
  assert.equal(choose("fr","ar"),"ar");
  assert.equal(choose("pt-BR","ar"),"pt-BR");
  const element={};
  apply(element,"ar");
  assert.deepEqual(element,{lang:"ar",dir:"rtl"});
  assert.throws(()=>apply(element,"fr"));
  const fields={title:{"pt-BR":"Mapa",ar:"خريطة"}};
  api.requireComplete(profile,fields);
  assert.throws(()=>api.requireComplete({locales:profile.locales},fields),/title.*fr/);
  assert.deepEqual(api.missing(profile,fields.title),["fr"]);
});

test("unknown, malformed, repeated or empty language choices cannot be released",()=>{
  for(const activeLocales of [[],["fr","fr"],["en"],"fr"])
    assert.throws(()=>api.active({locales:{fr:"ltr"},activeLocales}));
  for(const spec of ["","fr","en:ltr en:rtl","he:rtl:extra","fr:auto","bad_tag:ltr"])
    assert.throws(()=>api.parse(spec));
});
