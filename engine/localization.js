"use strict";

const StrataLocale = (() => {
  // Language order is editorial. Never synthesize missing strings during validation.
  function languages(profile) {
    const entries = Object.entries(profile?.locales ?? {});
    if (!entries.length) throw Error("Missing locale profile");
    for (const [tag, direction] of entries) {
      if (Intl.getCanonicalLocales(tag)[0] !== tag || !["ltr", "rtl"].includes(direction))
        throw Error("Invalid locale profile: " + tag);
    }
    return entries.map(([tag]) => tag);
  }

  function missing(profile, messages) {
    return languages(profile).filter(tag => {
      const value = messages?.[tag];
      return typeof value !== "string" || !Object.hasOwn(messages, tag) ||
        /^(?:[-–—?…]*|TODO|TBD|FIXME|null|undefined)$/i.test(value.trim());
    });
  }

  function compare(profile, fields, previous = {}) {
    const debt = [], blocked = [], review = [];
    const tags = languages(profile);
    for (const [key, now] of Object.entries(fields)) {
      const before = previous[key];
      const absent = missing(profile, now);
      const changed = tags.filter(tag => !before || before[tag] !== now?.[tag]);
      if (absent.length) (changed.length ? blocked : debt).push({key, absent});
      else if (changed.length && changed.length < tags.length) review.push({key, changed});
    }
    for (const key of Object.keys(previous)) {
      if (!Object.hasOwn(fields, key)) blocked.push({key, removed: true});
    }
    return {debt, blocked, review};
  }

  // All required languages stay subject to translation checks. Only a complete
  // subset is offered in the UI, in the order specified by the site.
  function active(profile) {
    const required = languages(profile);
    const tags = profile.activeLocales ?? required;
    if (!Array.isArray(tags) || !tags.length || new Set(tags).size !== tags.length ||
        tags.some(tag => !required.includes(tag))) throw Error("Invalid active locales");
    return Object.fromEntries(tags.map(tag => [tag,profile.locales[tag]]));
  }

  function settings(profile) {
    return Object.entries(active(profile)).map(([tag,dir]) => tag + ":" + dir).join(" ");
  }

  function parse(value) {
    const rows = value.trim().split(/\s+/).map(pair=>pair.split(":"));
    const locales = Object.fromEntries(rows);
    if (rows.some(row=>row.length!==2) || rows.length!==languages({locales}).length)
      throw Error("Invalid language settings");
    return locales;
  }

  function requireComplete(profile,fields) {
    const published = {locales:active(profile)};
    for (const [key,values] of Object.entries(fields)) {
      const gaps = missing(published,values);
      if (gaps.length) throw Error("Incomplete active translation: " + key + " / " + gaps.join(", "));
    }
  }

  function selector(locales) {
    const tags = languages({locales});
    const valid = value => tags.includes(value);
    const choose = (...preferences) => preferences.find(valid) ?? tags[0];
    function apply(element,tag) {
      if (!valid(tag)) throw Error("Inactive locale: " + tag);
      element.lang = tag;
      element.dir = locales[tag];
    }
    return {tags, valid, choose, apply};
  }

  return {languages, missing, compare, active, settings, parse, requireComplete, selector};
})();
if (typeof module === "object" && module.exports) module.exports = StrataLocale;
