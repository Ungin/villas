"use strict";

const StrataPublications = (() => {
  function assert(valid, message) {
    if (!valid) throw TypeError(message);
  }

  function documentUrl(href) {
    if (href == null) return null;
    assert(typeof href === "string" && href === href.trim(), "Invalid source URL");
    const url = new URL(href);
    assert(["http:", "https:"].includes(url.protocol) && !url.username && !url.password, "Invalid source URL");
    return href.split("#")[0];
  }

  function normalizeDoi(input) {
    if (input == null) return null;
    assert(typeof input === "string", "Invalid DOI");
    const normalized = input.trim().replace(/^(?:doi:\s*|https?:\/\/(?:dx\.)?doi\.org\/)/i, "").toLowerCase();
    assert(/^10\.\d{4,9}\/\S+$/.test(normalized), "Invalid DOI");
    return normalized;
  }

  function doiMetadata(row) {
    if (row.doi != null) return {value:normalizeDoi(row.doi), origin:"field"};
    const match = (row.citation || row.ref || "").match(/\b10\.\d{4,9}\/[-._;()/:a-z0-9]+/i);
    if (match) return {value:normalizeDoi(match[0].replace(/\.$/,"")), origin:"text-candidate"};
    if (/^https?:\/\/(?:dx\.)?doi\.org\/10\.\d{4,9}\/[^?#]+/i.test(row.href))
      return {value:normalizeDoi(row.href.split(/[?#]/)[0]), origin:"link-candidate"};
    return null;
  }

  function languages(tags) {
    if (tags == null) return [];
    assert(Array.isArray(tags) && tags.every(tag => typeof tag === "string"), "Invalid publication languages");
    return Intl.getCanonicalLocales(tags);
  }

  // Approximation only for a known representative sample of the same edition.
  function estimateSize({sampleBytes, samplePages, pages}) {
    assert([sampleBytes,samplePages,pages].every(n => Number.isSafeInteger(n) && n > 0) &&
      samplePages <= pages, "Invalid size sample");
    const bytes = Math.round(sampleBytes * (pages / samplePages));
    assert(Number.isSafeInteger(bytes), "Size outside safe range");
    return {bytes, basis:"page-sample", sampleBytes, samplePages, pages};
  }

  // A measured range or response header is never used to infer reuse permission.
  function sizeInfo({bytes, estimate} = {}) {
    if (bytes != null) {
      assert(Number.isSafeInteger(bytes) && bytes > 0, "Invalid size");
      return {bytes, precision:"reported"};
    }
    if (estimate == null) return null;
    assert(Number.isSafeInteger(estimate.bytes) && estimate.bytes > 0 &&
      typeof estimate.basis === "string" && estimate.basis.trim(), "Estimate needs a basis");
    return {bytes:estimate.bytes, precision:"estimated", basis:estimate.basis};
  }

  function formatSize(file, locale) {
    const size = sizeInfo(file);
    if (!size) return null;
    const [unit, divisor] = size.bytes >= 1e6 ? ["megabyte", 1e6] :
      size.bytes >= 1e3 ? ["kilobyte", 1e3] : ["byte", 1];
    const label = new Intl.NumberFormat(locale, {
      style:"unit", unit, maximumFractionDigits:2
    }).format(size.bytes / divisor);
    return (size.precision === "estimated" ? "≈ " : "") + label;
  }

  function describeResource(file) {
    const access = file.availability === "restricted" ? "restricted" :
      file.availability === "unavailable" ? "unavailable" :
      file.accessHint === "account" ? "possible-login" :
      file.accessHint === "record" ? "catalogue" :
      file.availability === "available" ? "available" : "unknown";
    const linkType = file.kind === "pdf" ? "pdf" : file.kind === "image" ? "image" :
      /^(?:dx\.)?doi\.org$/i.test(new URL(file.url).hostname) ? "doi" :
      file.fullText ? "landing" : "web";
    return {...file, access, linkType, languages:languages(file.languages), size:sizeInfo(file),
      license:file.grant?.status === "verified" && file.grant.url === file.url &&
        file.sha256 && file.grant.sha256 === file.sha256 ? file.grant.license ?? null : null};
  }

  function group(rows, field) {
    const result = new Map();
    for (const row of rows) {
      const key = row[field];
      if (key == null) continue;
      if (!result.has(key)) result.set(key, []);
      result.get(key).push(row);
    }
    return result;
  }

  // Index one projection. Multiple matches are visible to the editor, never merged by guesswork.
  function library(data) {
    const records = new Map(data.records.map(row => [row.key,row]));
    const resources = new Map(data.resources.map(file => [file.url,file]));
    const citations = group(data.citations, "site");
    const annotations = group(data.figures, "site");
    const illustrations = group(data.figures, "source");
    const citedBy = group(data.citations, "source");
    const byDoi = group(data.records.filter(r => r.identifier).map(r => ({
      doi:r.identifier.value, source:r.key, origin:r.identifier.origin
    })), "doi");
    function publication(key) {
      const record = records.get(key);
      if (!record) return null;
      const resource = resources.get(record.resource) ?? null;
      return {record, resource, fullText:resources.get(resource?.fullText) ?? null,
        citations:citedBy.get(key) ?? [], figures:illustrations.get(key) ?? []};
    }
    return {
      publication,
      doi: input => byDoi.get(normalizeDoi(input)) ?? [],
      resource: href => resources.get(documentUrl(href)) ?? null,
      site: id => ({figures:annotations.get(id) ?? [], references:(citations.get(id) ?? [])
        .map(citation => ({citation, publication:publication(citation.source)}))})
    };
  }

  // One work per explicit editorial key. Anonymous rows match only as complete lines.
  // Preserve every individual citation, including locators, in library.site().
  function bibliography(index, site) {
    const entries = new Map();
    for (const {citation, publication} of index.site(site).references) {
      const {record} = publication;
      const key = record.work ?? record.key;
      const canonical = index.publication(key).record;
      if (!(canonical.workTitle || canonical.ref || canonical.citation)) continue;
      if (!entries.has(key)) entries.set(key, {...canonical, relatedUrls:[]});
      const links = entries.get(key).relatedUrls;
      const url = citationUrl(record, citation.pdfPage);
      if (url && url !== canonical.href && !links.includes(url)) links.push(url);
    }
    return [...entries.values()];
  }

  function registry(pub) {
    const files = new Map();
    function register(href) {
      const url = documentUrl(href);
      if (!url || files.has(url)) return files.get(url);
      const legacy = pub?.describe(url, false).kind;
      const file = {url, kind:legacy === "pdf" ? "pdf" : "link",
        availability:legacy === "locked" ? "restricted" : "unknown"};
      if (legacy) file.accessHint = legacy;
      if (/\.pdf$/i.test(new URL(url).pathname)) file.formatHint = "pdf";
      files.set(url, file);
      return file;
    }
    function complete() {
      if (pub) {
        for (const [url, file] of pub.papers) {
          const {rights, ...meta} = file;
          Object.assign(register(url), meta, {
            kind:"pdf", availability:"available", checked:pub.checked,
            rightsHint:{code:rights, ...pub.rightsInfo(file, false)}
          });
        }
        for (const [landing, pdf] of pub.journalFiles) register(landing).fullText = pdf;
      }
      return [...files.values()];
    }
    return {register, complete};
  }

  function sourceRow({key, source, work, role, collection}) {
    const {url:href, figures, ...meta} = source;
    return {...meta, key, work, role, collection, href};
  }

  function sourceFile(file, source) {
    if (source.access === "restricted") file.availability = "restricted";
    if (source.access === "pdf") file.kind = "pdf";
    if (source.sizeBytes > 0) file.bytes = source.sizeBytes;
  }

  function references(place) {
    return place.references.map(([source, locator, pdfPage]) =>
      ({site:place.id, source, locator, pdfPage, mention:!!place.mentions?.includes(source)}));
  }

  function inlineRow({ref, type, url:href}, identify = JSON.stringify) {
    const key = "line-" + identify([type, ref, href ?? null]);
    return {key, work:null, ref, type, href};
  }

  // Browser views read previously validated rows in memory. No duplicate catalogue
  // download, filesystem, rights decisions, network requests or persistent keys.
  function view(records, citations, files = []) {
    return library({
      records:records.map(row => ({...row, resource:documentUrl(row.href),
        languages:languages(row.languages), identifier:doiMetadata(row)})),
      citations, resources:files.map(describeResource), figures:[]
    });
  }

  function keyed(sources, places, work = key => key) {
    const {register, complete} = registry();
    const records = Object.entries(sources).map(([key, source]) => {
      if (source.url) sourceFile(register(source.url), source);
      return sourceRow({key, source, work:work(key)});
    });
    return view(records, places.flatMap(references), complete());
  }

  function inline(sites, inventory) {
    const {register, complete} = registry(inventory);
    const records = new Map(), citations = [];
    for (const site of sites) {
      for (const entry of site.bibliography ?? []) {
        const record = inlineRow(entry);
        register(record.href);
        records.set(record.key, record);
        citations.push({site:site.id, source:record.key});
      }
    }
    return view([...records.values()], citations, complete());
  }

  function citationUrl(record, pdfPage) {
    if (pdfPage == null) return record.href;
    assert(record.href && Number.isSafeInteger(pdfPage) && pdfPage > 0, "Invalid PDF location");
    return documentUrl(record.href) + "#page=" + pdfPage;
  }

  function doiUrl(record) {
    if (!record.doi) return null;
    return "https://doi.org/" + normalizeDoi(record.doi).split("/").map(encodeURIComponent).join("/");
  }

  function citationText(record) {
    return [record.citation ?? record.ref, doiUrl(record) ?? record.href].filter(Boolean).join(" ");
  }

  // Original references remain intact. No inferred author, title, DOI, language,
  // document type or publication year for an unparsed line.
  function ris(records) {
    return records.map(row => {
      let fields;
      if (row.workTitle) {
        const book = row.category === "book", archive = row.category === "archive";
        const pages = String(row.pages ?? "").match(/^(\d+)\s*[-–—]\s*(\d+)$/);
        fields = [["TY", book ? "BOOK" : archive ? "RPRT" : "JOUR"], ["TI",row.workTitle],
          ...(row.authors ?? []).map(name => [book ? "ED" : "AU",name]),
          ["PY",row.year], [book || archive ? "PB" : "JO",row.journal], ["SN",row.isbn],
          ["VL",row.volume], ["IS",row.issue], ["SP",pages ? pages[1] : row.pages], ["EP",pages?.[2]]];
      } else {
        const original = row.ref ?? row.citation;
        assert(original?.trim(), "Missing original citation");
        fields = [["TY","GEN"], ["N1",original]];
      }
      if (row.href) documentUrl(row.href);
      fields.push(["DO",normalizeDoi(row.doi)], ["UR",row.href],
        ...(row.relatedUrls ?? []).map(url => {
          documentUrl(url);
          return ["L2",url];
        }),
        ...languages(row.languages).map(tag => ["LA",tag]));
      return fields.filter(([,value]) => value != null && String(value).trim())
        .map(([tag,value]) => tag + "  - " + String(value).replace(/[\r\n\u2028\u2029]+/g, " "))
        .join("\r\n") + "\r\nER  - \r\n";
    }).join("\r\n");
  }

  function risUrl(records) {
    return "data:application/x-research-info-systems;charset=utf-8," + encodeURIComponent(ris(records));
  }

  const downloadLabels = Object.freeze({
    ru:"Скачать библиографию (RIS)", en:"Download bibliography (RIS)",
    he:"הורדת הביבליוגרפיה (RIS)", tr:"Kaynakçayı indir (RIS)"
  });

  return {documentUrl, normalizeDoi, doiMetadata, languages, estimateSize, sizeInfo, formatSize,
    describeResource, library, bibliography, registry, sourceRow, sourceFile, references, inlineRow,
    keyed, inline, citationUrl, doiUrl, citationText, ris, risUrl, downloadLabels};
})();
if (typeof module === "object" && module.exports) module.exports = StrataPublications;
