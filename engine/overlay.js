"use strict";

// Pixel origin at top left. Grid coordinates are [east,north] in metres.
// A regional CRS adapter alone converts those metres to [latitude,longitude].
const StrataOverlay = (() => {
  function check(ok, message) { if (!ok) throw Error(message); }
  const pair = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
  function wgs84(point) {
    check(pair(point) && Math.abs(point[0]) <= 90 && Math.abs(point[1]) <= 180, "Invalid WGS84 position");
    return point;
  }
  function register(spec) {
    const {method, size, digits} = spec;
    if (method === "unplaced" || method === "generalized") return null;
    check(pair(size) && size.every(n => Number.isSafeInteger(n) && n > 0), "Invalid sheet size");
    check(Number.isInteger(digits) && digits >= 0 && digits <= 7, "Missing rounding policy");
    function pixel(p) {
      check(pair(p) && p.every((v,i) => v >= 0 && v < size[i]), "Pixel outside sheet");
      return p;
    }
    let convert;
    if (method === "grid") {
      const {marks, crs, toWgs84} = spec;
      check(crs && typeof toWgs84 === "function" && marks?.length === 3, "Three grid marks and CRS required");
      for (const {xy, en} of marks) {
        pixel(xy);
        check(pair(en), "Invalid grid mark");
      }
      const [a,b,c] = marks;
      const difference = (p,q) => [p[0]-q[0],p[1]-q[1]];
      const cross = (p,q) => p[0]*q[1]-p[1]*q[0];
      const u = difference(b.xy,a.xy), v = difference(c.xy,a.xy);
      const e = difference(b.en,a.en), n = difference(c.en,a.en);
      const det = cross(u,v);
      // A reflected sheet or a poorly conditioned basis needs manual review.
      const stable = (x,y) => Math.abs(cross(x,y)) > 1e-5*Math.hypot(...x)*Math.hypot(...y);
      check(stable(u,v) && stable(e,n) && det*cross(e,n) < 0, "Degenerate or reflected grid");
      convert = p => {
        const d = difference(p,a.xy), s = cross(d,v)/det, t = cross(u,d)/det;
        return toWgs84(a.en.map((x,i) => x+s*e[i]+t*n[i]));
      };
    } else {
      check(method === "anchor", "Unknown registration method");
      const {anchor, metresPerPixel, metresPerDegree, northUp} = spec;
      check(northUp === true && Number.isFinite(metresPerPixel) && metresPerPixel > 0 &&
        pair(metresPerDegree) && metresPerDegree.every(n => n > 0), "Invalid north-up scale");
      const [x,y] = pixel(anchor.xy), [lat,lon] = wgs84(anchor.position);
      convert = p => [lat-(p[1]-y)*metresPerPixel/metresPerDegree[0],
        lon+(p[0]-x)*metresPerPixel/metresPerDegree[1]];
    }
    return xy => wgs84(convert(pixel(xy))).map(v => Number(v.toFixed(digits)));
  }

  // Independently read symbols can be compared with catalogue positions.
  // Distances describe the discrepancy of those two readings only.
  function compare(project, checks, distance) {
    return checks.map(({id, xy, reference}) => {
      const position = project(xy);
      const metres = distance(position,wgs84(reference));
      check(Number.isFinite(metres) && metres >= 0, "Invalid comparison distance");
      return {id, position, metres};
    });
  }

  function compile({region, sheets, features}, {graph, sources, periods}) {
    check(region === graph.region, "Wrong overlay region");
    const plans = new Map(), ids = new Set(), eras = new Set(periods);
    function document(key) {
      const doc = sources.get(key);
      check(doc?.label?.trim() && /^https:\/\//.test(doc.url), "Missing source " + key);
      return doc;
    }
    for (const sheet of sheets) {
      check(sheet.id && !plans.has(sheet.id), "Duplicate or missing sheet");
      check(sheet.locator?.trim(), "Missing sheet locator");
      plans.set(sheet.id,{...sheet, document:document(sheet.source), project:register(sheet)});
    }
    const rows = features.map(feature => {
      const {id, subject, sheet, period, shape, radius, paths, xy, centre} = feature;
      check(id && !ids.has(id), "Duplicate or missing feature " + id);
      ids.add(id);
      const plan = plans.get(sheet);
      check(plan, "Unknown sheet " + sheet);
      const node = graph.get(subject);
      check(eras.has(period), "Unknown period " + period);
      const row = {id, subject, site:node.card, period, shape, plan,
        source:feature.source ? document(feature.source) : plan.document,
        title:feature.title, ink:feature.ink};
      if (plan.method === "unplaced") {
        check(shape === "none" && !paths && !xy && !centre && !radius, "Unplaced plan has geometry");
        return row;
      }
      check(node.card, "Mapped feature has no card");
      if (shape === "zone") {
        check(Number.isFinite(radius) && radius > 0 && !paths, "Invalid display radius");
        if (plan.method === "generalized") {
          check(!xy && wgs84(centre).every(v => v === +v.toFixed(3)), "Expected generalized centre");
          return {...row, centre, radius};
        }
        check(!centre, "Expected a sheet position");
        return {...row, centre:plan.project(xy), radius};
      }
      check(plan.method === "grid" && ["line","polygon"].includes(shape) &&
        !xy && !centre && !radius, "Only a grid supports outlines");
      check(Array.isArray(paths) && paths.length, "Missing paths");
      const projected = paths.map(path => {
        const points = path.map(plan.project);
        check(new Set(points.map(p => p.join(","))).size >= (shape === "line" ? 2 : 3), "Collapsed path");
        if (shape === "polygon") {
          const [a,b] = points[0];
          const area = points.reduce((total,[x,y],i) => {
            const [u,v] = points[(i+1)%points.length];
            return total + (x-a)*(v-b)-(u-a)*(y-b);
          },0);
          check(Math.abs(area) > 1e-15, "Collapsed polygon");
        }
        return points;
      });
      return {...row, paths:projected};
    });
    return {rows, plans,
      select({sites, periods, hidden = new Set()}) {
        return rows.filter(r => r.shape !== "none" && sites.has(r.site) &&
          periods.has(r.period) && !hidden.has(r.id));
      }
    };
  }

  // Leaflet is supplied by the caller. The adapter owns wording, source
  // annotations and focus. Updating a layer never navigates the map.
  function layer(L, group, decorate) {
    let last = [], opacity = 85, enabled = true;
    function paint() {
      group.clearLayers();
      if (!enabled || !opacity) return;
      const alpha = opacity/100;
      for (const row of last) {
        if (row.shape === "zone") {
          L.circle(row.centre, {radius:row.radius, color:row.ink, weight:1.6, dashArray:"4 5",
            opacity:alpha, fillOpacity:.08*alpha, interactive:false}).addTo(group);
          continue;
        }
        const polygon = row.shape === "polygon";
        const draw = polygon ? L.polygon : L.polyline;
        const style = {lineJoin:"round", dashArray:polygon ? null : "9 7", fillOpacity:0};
        for (const points of row.paths) {
          draw(points,{...style, weight:7, color:"#18140c", opacity:.75*alpha, interactive:false}).addTo(group);
          const mark = draw(points,{...style, weight:3.5, color:row.ink, opacity:alpha,
            fillOpacity:.25*alpha}).addTo(group);
          if (decorate) decorate(mark,row);
        }
      }
    }
    return {
      update(rows) {last=rows; paint();},
      setOpacity(value) {
        check(Number.isFinite(value) && value >= 0 && value <= 100, "Invalid opacity");
        opacity=value; paint();
      },
      setEnabled(value) {enabled=Boolean(value); paint();},
      get enabled() {return enabled;},
      get opacity() {return opacity;},
      clear() {last=[]; group.clearLayers();}
    };
  }
  return {register, compare, compile, layer};
})();
if (typeof module !== "undefined") module.exports = StrataOverlay;
