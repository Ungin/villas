"use strict";
const assert=require("node:assert/strict");
const {archaeology:{inspect},localization:{active}}=require("../engine");
const profiles=require("../regions/profiles.json");
const {load}=require("./atlas-adapters.cjs");

const required=values=>({values,required:true});
const scale={range:[1,5]};
function dated(row) {
  return {id:row.id,periods:row.periods,main:row.mainPeriod,start:row.founded,end:row.abandoned};
}

function israel(data,profile) {
  const {classification,labels,atlas,places,villas,periods}=data;
  const byId=new Map(atlas.map(s=>[s.id,s]));
  for (const place of places) {
    const row=byId.get(place.id);
    assert(row,place.id+" missing atlas record");
    assert.deepEqual([...place.periods],[...row.periods],place.id+" conflicting periods");
  }
  const rows=new Map(classification.rows.map(row=>[row.id,row]));
  const facets={
    access:required(Object.keys(labels.access)), level:required(Object.keys(labels.level)),
    scope:required(classification.scopes), topics:{...required(Object.keys(labels.type)),multiple:true}
  };
  const lastYearCE=profile.lastYearCE;
  const map=inspect({periods,lastYearCE,facets},atlas.map(site=>{
    const {access,level,scope,type}=rows.get(site.id);
    return {...dated(site),values:{access,level,scope,topics:type}};
  }));
  // Legacy cards have human-readable date labels only. Keep them out of
  // numeric period statistics, even if they share an ID with the map.
  const [lang]=Object.keys(active(profile));
  const views=inspect({periods:[],lastYearCE,mode:"text",facets:{
    kind:required(["villa","city"]),
    subtype:required(["palace","fortress-palace","villa","manor","mansion","city","town","probable-villa"]),
    panorama:scale
  }},villas.map(row=>({...dated(row),label:row.period[lang],
    values:{kind:row.type,subtype:row.subtype,panorama:row.view}})));
  return {atlas:map,villas:views};
}

function coastal(data,profile,exclusivePeriods) {
  const {periods,sites,mapText}=data;
  const tags=Object.keys(active(profile));
  const types=Object.keys(mapText[tags[0]].typeName);
  for (const tag of tags) for (const key of types)
    assert(mapText[tag].typeName[key]?.trim(),tag+" missing type "+key);
  const facets={
    kind:required(types),significance:scale,
    access:required(["museum","open","unknown","closed","submerged","restricted"]),
    preservation:{values:["excellent","good","partial","poor","unknown"]},
    size:{values:["metropolis","city","town","small","unknown"]},
    excavation:{values:["active","past","surveyed","excavated","unknown"]}
  };
  const rows=sites.map(row=>({...dated(row),values:{kind:row.type,significance:row.significance,
    access:row.access,preservation:row.preservation,size:row.sizeClass,excavation:row.excavationStatus}}));
  return {atlas:inspect({periods,lastYearCE:profile.lastYearCE,facets,exclusivePeriods},rows)};
}

const adapters={
  israel,
  bodrum:(data,profile)=>coastal(data,profile,["undated"]),
  pontus:(data,profile)=>coastal(data,profile,[])
};

function report(region, read) {
  assert(Object.hasOwn(adapters,region),"No chronology adapter for "+region);
  const profile=profiles[region];
  return {region,lastYearCE:profile.lastYearCE ?? null,views:adapters[region](load(region,read),profile)};
}

if (require.main===module) {
  const [region,...extra]=process.argv.slice(2);
  assert(!extra.length,"Usage: npm run check:archaeology -- [region]");
  for (const id of region?[region]:Object.keys(profiles)) console.log(JSON.stringify(report(id)));
}
module.exports={report,adapters};
