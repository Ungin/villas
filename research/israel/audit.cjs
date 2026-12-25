// Structural checks only. Reading two papers and reconciling their claims is editorial work.
const assert=require("node:assert/strict");
const both=v=>v?.ru?.trim() && v?.en?.trim();
const unique=(a,where)=>assert.equal(a.length,new Set(a).size,where+" duplicate");
const sorted=a=>Array.from(a).sort();

module.exports=function audit({IL,ILRecords:r,ILGuide:g,ARCH_SITES:sites,IL_CAESAREA,IL_SHARON,IL_AKKO,IL_BEERSHEBA}){
  unique(sites.map(s=>s.id),"atlas ID");
  unique(sites.map(s=>String(s.coords)),"same map position");
  unique(IL.places.map(p=>p.id),"regional ID");
  unique(r.rows.map(([id])=>id),"classification");
  assert.deepEqual(sorted(r.byId.keys()),sorted(sites.map(s=>s.id)),"one classification per record");
  const totals={};
  for(const site of sites){
    const {id}=site, {scope,level,type}=r.byId.get(id);
    assert(Object.hasOwn(r.scopes,scope) && Object.hasOwn(g.labels.level,level),id+" scope/level");
    totals[scope]=(totals[scope]||0)+1;
    assert(type.length && type.every(k=>Object.hasOwn(g.labels.type,k)),id+" missing or unknown tag");
    unique(type,id+" tag");
    assert(both(site.name)&&both(site.desc)&&both(site.periodText)&&site.periods.length,id+" empty record");
    assert(IL.byId.has(id)||site.links.length,id+" missing source");
    for(const l of site.links)if(l.role)assert(Object.hasOwn(r.roles,l.role),id+" source role");
  }
  const sources=Object.keys(IL.sources);
  unique([...Object.keys(IL_CAESAREA.sources),...Object.keys(IL_SHARON.sources),...Object.keys(IL_AKKO.sources),...Object.keys(IL_BEERSHEBA.sources)],"source ID");
  unique(r.sourceRows.map(([key])=>key),"source role");
  assert.deepEqual(sorted(r.sourceRole.keys()),sorted(sources),"unclassified source or stale key");
  for(const key of sources){
    const src=IL.sources[key];
    assert(both(src.title)&&new URL(src.url).protocol==="https:",key+" source");
    assert(Object.hasOwn(r.roles,r.sourceRole.get(key)),key+" missing role");
    const base=r.work(key);
    assert(IL.sources[base] && r.work(base)===base && r.sourceRole.get(key)===r.sourceRole.get(base),key+" work");
  }
  unique(sources.map(k=>new URL(IL.sources[k].url).href),"source URL");

  const contexts=new Map(),review=[],shared=[];
  let edges=0,notes=0;
  for(const p of IL.places){
    const {id,locator:loc}=p, keys=p.references.map(([key])=>key);
    assert(keys.length && both(p.detail) && p.accessKind,id+" missing reference, notes or access");
    unique(p.references.map(ref=>JSON.stringify(ref)),id+" reference");
    for(const [key,,page] of p.references){
      const src=IL.sources[key];
      assert(src && (src.access!=="pdf" || (Number.isInteger(page)&&page>0)),id+" invalid source or page "+key);
    }
    if(loc?.number){
      if(!contexts.has(loc.number))contexts.set(loc.number,[]);
      contexts.get(loc.number).push(id);
    }
    if(p.relatedLabel)assert(p.related && both(p.relatedLabel),id+" relationship label");
    for(const key of p.mentions||[])assert(keys.includes(key),id+" secondary reference "+key);
    for(const key of [p.parent,p.overview,p.related].filter(Boolean))
      assert(key!==id && IL.byId.has(key),id+" invalid link to "+key);
    assert(!(p.parent && p.overview),id+" conflicting grouping");
    const path=new Set();
    for(let a=p;a;a=IL.byId.get(a.parent||a.overview)){
      assert(!path.has(a.id),id+" cycle in map groups");
      path.add(a.id);
    }
    for(const claim of p.evidence||[]){
      assert(["reported","interpretation","uncertain"].includes(claim.kind)&&both(claim),id+" invalid evidence note");
      assert(claim.sources.length && claim.sources.every(k=>keys.includes(k)),id+" unreferenced claim");
      unique(claim.sources.map(r.work),id+" same work cited twice for one claim");
      notes++;
    }
    const works=IL.works(p);
    unique(works,id+" bibliography");
    if(!keys.some(k=>["report","study"].includes(r.sourceRole.get(k))&&!p.mentions?.includes(k)))review.push(id);
    const others=IL.citedTogether(p);
    if(others.size)shared.push(id);
    for(const [other,common] of others){
      assert(id!==other.id && common.length,id+" self-reference or missing work");
      unique(common,id+" duplicate cross-reference");
      for(const k of common)assert(works.includes(k)&&IL.works(other).includes(k),id+" missing shared work");
      assert.deepEqual(sorted(common),sorted(IL.citedTogether(other).get(p)),id+" missing return link");
      edges++;
    }
  }
  // Haddad et al., 2020. Each of these areas contains two distinct structures.
  // Any new collision must be reconciled with a plan before publication.
  const exceptions={
    "A-8215 · C3":["ibreika-villa","ibreika-wine"],
    "A-8215 · C5":["ibreika-mausoleum","ibreika-oil"]
  };
  for(const [key,ids] of contexts)if(ids.length>1)
    assert.deepEqual(sorted(ids),exceptions[key],key+" ambiguous excavation locator");
  return {totals,sources:sources.length,works:new Set(sources.map(r.work)).size,
    sharedRecords:shared.length,sharedPairs:edges/2,notes,needsDirectResearchSource:review,
    baseRecordsWithoutDossier:sites.filter(s=>!IL.byId.has(s.id)).map(s=>s.id)};
};
