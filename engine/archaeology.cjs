"use strict";
const assert = require("node:assert/strict");

function keys(values, field) {
  assert(Array.isArray(values) && values.length && values.every(x=>typeof x==="string" && x.trim()),
    "Missing or invalid " + field);
  const unique = new Set(values);
  assert.equal(unique.size,values.length,"Duplicate " + field);
  return unique;
}

function year(value, field) {
  if (value != null) assert(Number.isSafeInteger(value), "Invalid year " + field);
}

// Only archaeological dates enter this function. Publication years, permits,
// access checks and modern locations are separate facts.
function interval({start,end}, lastYearCE, field) {
  year(start,field + ".start");
  year(end,field + ".end");
  if (start != null && end != null) assert(start<=end, "Reversed dates " + field);
  if (lastYearCE != null) for (const n of [start,end])
    if (n != null) assert(n<=lastYearCE, field + " exceeds " + lastYearCE + " CE");
}

function vocabulary(spec) {
  return new Map(Object.entries(spec).map(([field,rule])=>{
    if (rule.range) {
      const [lo,hi]=rule.range;
      assert(rule.range.length===2 && [lo,hi].every(Number.isSafeInteger) && lo<=hi, field);
      return [field,{...rule,accept:n=>Number.isSafeInteger(n) && n>=lo && n<=hi}];
    }
    const values=keys(rule.values,field);
    return [field,{...rule,accept:value=>values.has(value)}];
  }));
}

// One independent view at a time. The order of named periods is editorial.
// A timeline may contain overlapping intervals or have no numeric bounds at all.
function inspect({periods, lastYearCE, facets={}, exclusivePeriods=[], mode="periods"}, rows) {
  assert(["periods","text"].includes(mode), "Unknown chronology mode");
  year(lastYearCE,"lastYearCE");
  assert(Array.isArray(periods), "Expected a period dictionary");
  if (mode==="periods" || periods.length) keys(periods.map(p=>p.id),"period ID");
  const byId=new Map(periods.map(p=>[p.id,p]));
  const ends=periods.map(p=>p.end).filter(n=>n!=null);
  const horizon=ends.length && ends.length===periods.length ? Math.max(...ends) : null;
  const unbounded=[];
  for (const period of periods) {
    interval(period,lastYearCE,period.id);
    if (period.start==null || period.end==null) unbounded.push(period.id);
  }
  for (const id of exclusivePeriods) assert(byId.has(id),"Unknown exclusive period " + id);
  const rules=vocabulary(facets);
  const seen=new Set(), review=[], counts=Object.fromEntries(periods.map(p=>[p.id,0]));
  const absent=Object.fromEntries([...rules.keys()].map(name=>[name,0]));
  for (const row of rows) {
    const {id,start,end,main,values={}}=row;
    assert(typeof id==="string" && id.trim() && !seen.has(id), "Duplicate or missing object " + id);
    seen.add(id);
    interval(row,lastYearCE,id);
    if (horizon!=null && ((start!=null && start>horizon) || (end!=null && end>horizon)))
      review.push({id,reason:"past-timeline",start,end,horizon});
    if (mode==="periods") {
      const selected=keys(row.periods,id+" periods");
      assert(selected.has(main),id+" missing main period " + main);
      for (const key of selected) {
        const period=byId.get(key);
        assert(period,id+" unknown period "+key);
        if (exclusivePeriods.includes(key)) assert.equal(selected.size,1,id+" conflicting periods");
        counts[key]++;
        if ((period.start!=null && end!=null && period.start>end) ||
            (period.end!=null && start!=null && period.end<start)) {
          review.push({id,reason:"disjoint-period",period:key,start,end,
            periodStart:period.start,periodEnd:period.end});
        }
      }
    } else {
      assert(typeof row.label==="string" && row.label.trim(),id+" missing date label");
      assert(!row.periods?.length && main==null,id+" unexpected period assignment");
    }
    for (const field of Object.keys(values)) assert(rules.has(field),id+" undeclared facet "+field);
    for (const [field,rule] of rules) {
      const value=values[field];
      if (value==null) {
        assert(!rule.required,id+" missing "+field);
        absent[field]++;
        continue;
      }
      const list=rule.multiple ? keys(value,id+" "+field) : [value];
      for (const item of list) assert(rule.accept(item),id+" invalid "+field+" "+item);
    }
  }
  return {objects:seen.size, mode, unbounded, counts, absent, review};
}

module.exports={inspect};
