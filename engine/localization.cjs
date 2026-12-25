"use strict";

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

module.exports = {languages, missing, compare};
