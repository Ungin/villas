"use strict";

// Map view models are disposable. No DOM, Leaflet, region defaults or writes to source rows.
const StrataCard = (() => {
  function escape(value) {
    return String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;")
      .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  function external(href) {
    const url = new URL(href);
    if (typeof href !== "string" || !/^https?:\/\//i.test(href) ||
        !["https:", "http:"].includes(url.protocol) || url.username || url.password)
      throw TypeError("Invalid card URL");
    return href;
  }

  function identifier(value) {
    if (typeof value !== "string" || !/^[a-z0-9][a-z0-9_-]*$/.test(value))
      throw TypeError("Invalid card identifier");
    return value;
  }

  function text(values, lang, field) {
    const value = values?.[lang];
    if (!Object.hasOwn(values ?? {},lang) || typeof value !== "string" || !value.trim())
      throw TypeError("Missing card text: " + field + "/" + lang);
    return value;
  }

  function model(row, {region, view, lang, kind = row.type, scope, level, topics = [], accessCode}) {
    const path = [region,view,row.id].map(identifier);
    if (!Array.isArray(row.coords) || row.coords.length !== 2 ||
        !row.coords.every(Number.isFinite) || Math.abs(row.coords[0]) > 90 || Math.abs(row.coords[1]) > 180)
      throw RangeError("Invalid coordinates at " + path.join("/"));
    const optional = (values, field) => values == null ? null : text(values,lang,field);
    const links = (row.links ?? []).map(({url,label,role}) => {
      if (typeof label !== "string" || !label.trim()) throw TypeError("Missing link label");
      return {url:external(url), label, role:role ?? null};
    });
    return {
      key:path.join("/"), id:row.id, region, view, lang,
      title:text(row.name,lang,"name"), description:text(row.desc,lang,"desc"),
      highlight:optional(row.highlight,"highlight"), viewNote:optional(row.viewNote,"viewNote"),
      coords:row.coords.slice(), links,
      chronology:{periods:[...(row.periods ?? [])], main:row.mainPeriod ?? null,
        label:optional(row.periodText ?? row.period,"period")},
      classification:{kind:kind ?? null, subtype:row.subtype ?? null,
        scope:scope ?? null, level:level ?? null, topics:[...topics]},
      ratings:{significance:row.significance ?? null, panorama:row.view ?? null},
      access:{code:accessCode ?? (typeof row.access === "string" ? row.access : null),
        note:optional(row.accessNote ?? (typeof row.access === "object" ? row.access : null),"access")}
    };
  }

  // Templates receive raw text. Only these helpers create their own markup.
  function heading(card, url) {
    const title = escape(card.title);
    const content = url
      ? `<a class="popup-title-link" href="${escape(external(url))}" target="_blank" rel="noopener">${title}<span class="pt-ext">↗</span></a>`
      : title;
    return `<h3 class="popup-title">${content}</h3>`;
  }

  function description(card) {
    return `<p class="popup-desc">${escape(card.description)}</p>`;
  }

  function note(value) {
    return value == null ? "" : `<p class="popup-viewnote">${escape(value)}</p>`;
  }

  function period(card, prefix = "") {
    const label = card.chronology.label;
    return label == null ? "" : `<div class="popup-period">${escape(prefix + label)}</div>`;
  }

  function download(card, rows, publications, className = "") {
    if (!rows.length) return "";
    const attr = className ? ` class="${escape(className)}"` : "";
    const label = text(publications.downloadLabels,card.lang,"RIS");
    return `<a${attr} download="${escape(card.id)}.ris" href="${escape(publications.risUrl(rows))}">${escape(label)}</a>`;
  }

  return {model, escape, heading, description, note, period, download};
})();
if (typeof module === "object" && module.exports) module.exports = StrataCard;
