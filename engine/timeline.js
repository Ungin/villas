"use strict";

// Period IDs are local to an atlas. Neither dates nor names establish membership.
const StrataTimeline = (() => {
  const defaultLimit = 8;
  const valid = id => typeof id === "string" && /^[a-z0-9][a-z0-9_-]*$/.test(id);
  const unique = ids => ids.every(valid) && new Set(ids).size === ids.length;
  const positive = n => Number.isSafeInteger(n) && n > 0;
  const localized = (name, languages) => languages.every(tag =>
    typeof name?.[tag] === "string" && name[tag].trim());
  function requireValue(ok, message) {
    if (!ok) throw TypeError(message);
  }

  // Produces the same small serializable projection at build time or at runtime.
  // All periods count towards the map. Only main-period candidates become picks.
  function project({region, version, periods, sites, languages, picks, limit=defaultLimit}) {
    requireValue(valid(region) && positive(version) && positive(limit), "Invalid timeline settings");
    requireValue(Array.isArray(languages) && languages.length, "Missing timeline languages");
    const ids = periods.map(p => p.id);
    requireValue(ids.length && unique(ids), "Duplicate or missing period");
    const groups = new Map(ids.map(id => [id,{total:0, main:new Map()}]));
    if (picks) requireValue(Object.keys(picks).length === ids.length &&
      ids.every(id => Object.hasOwn(picks,id)), "Mismatched editorial periods");
    const seen = new Set();
    for (const site of sites) {
      const {id, mainPeriod, periods:keys} = site;
      requireValue(valid(id) && !seen.has(id), "Duplicate or invalid site " + id);
      seen.add(id);
      requireValue(Array.isArray(keys) && unique(keys) && keys.includes(mainPeriod) &&
        keys.every(key => groups.has(key)), "Invalid period membership " + id);
      for (const key of keys) groups.get(key).total++;
      groups.get(mainPeriod).main.set(id,site);
    }
    const eras = ids.map(id => {
      const {total,main} = groups.get(id);
      const chosen = picks ? picks[id] : [...main.keys()].slice(0,limit);
      requireValue(Array.isArray(chosen) && unique(chosen) && chosen.length<=limit,
        "Invalid selection for " + id);
      const shown = chosen.map(key => {
        const site = main.get(key);
        requireValue(site && localized(site.name,languages), "Invalid pick " + key + " for " + id);
        return {id:key,name:Object.fromEntries(languages.map(tag => [tag,site.name[tag]]))};
      });
      return {id,total,shown};
    });
    return {version,region,size:sites.length,eras};
  }

  // Keep map targets local to the selected deployment. These are raw relative
  // URLs. The HTML consumer escapes attribute values exactly once.
  function links(target, lang, version) {
    requireValue(typeof target === "string" && /^[a-z0-9][a-z0-9_-]*\.html$/.test(target) &&
      typeof lang === "string" && /^[a-zA-Z0-9-]+$/.test(lang) && positive(version),
      "Invalid timeline destination");
    const map = target + "?lang=" + lang + "&vr=" + version;
    function url(kind,id) {
      requireValue(valid(id), "Invalid timeline link ID");
      return map + "#" + kind + "=" + id;
    }
    return {map,period:id=>url("period",id),site:id=>url("site",id)};
  }

  // Invalid or stale projections are rejected as a whole. A host may show a
  // retry screen. Unbounded periods and periods with no primary examples are valid.
  function view(index,{region,periods,version,lang,languages,target,limit=defaultLimit}) {
    if (!valid(region) || !positive(version) || !positive(limit) || !languages.includes(lang) ||
        index?.region!==region || index.version!==version ||
        !Number.isSafeInteger(index.size) || index.size<0 ||
        !Array.isArray(periods) || !periods.length || !unique(periods.map(p=>p?.id)) ||
        !Array.isArray(index.eras) || index.eras.length!==periods.length) return null;
    const urls = links(target,lang,version);
    const seen = new Set(), rows = [];
    for (const [i,period] of periods.entries()) {
      const entry = index.eras[i];
      if (entry?.id!==period.id || !Number.isSafeInteger(entry.total) ||
          entry.total<0 || entry.total>index.size || !Array.isArray(entry.shown) ||
          entry.shown.length>Math.min(limit,entry.total)) return null;
      const shown = [];
      for (const site of entry.shown) {
        if (!valid(site?.id) || seen.has(site.id) || !localized(site.name,languages)) return null;
        seen.add(site.id);
        shown.push({id:site.id,name:site.name[lang],href:urls.site(site.id)});
      }
      rows.push({period,total:entry.total,shown,href:urls.period(period.id)});
    }
    return seen.size<=index.size ? {urls,rows} : null;
  }

  return Object.freeze({defaultLimit,project,links,view});
})();

if (typeof module === "object" && module.exports) module.exports = StrataTimeline;
