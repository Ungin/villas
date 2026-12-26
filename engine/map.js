"use strict";

// The same file runs as a classic script and as the package's map entry.
// Leaflet is injected by the host. Reading the module needs no browser.
const StrataMap = (() => {
  // Split before decoding so an encoded ampersand cannot inject a filter.
  // The region owns its IDs, history policy and any non-catalogue commands.
  function fragment(hash, {acceptSitePrefix=true, parameters=false}={}) {
    const parts = hash.slice(1).split(parameters ? "&" : undefined);
    let token = "";
    try { token = decodeURIComponent(parts[0]); }
    catch (error) { if (!(error instanceof URIError)) throw error; }
    const period = token.startsWith("period=") ? token.slice(7) : null;
    const site = period !== null ? null : token.startsWith("site=") ?
      (acceptSitePrefix ? token.slice(5) : null) : token;
    return {token, site:site || null, period, params:parts.slice(1).join("&")};
  }

  // Rows are immutable for the lifetime of an atlas. Only the current locale's
  // text and the last result are retained. Filters run AFTER this cache.
  function search(rows, {normalize = s => s.toLowerCase(), text, matches}) {
    if (Boolean(text) === Boolean(matches)) throw TypeError("Provide text or matches");
    let language, index, last, result;
    return (query, lang) => {
      if (!index || lang !== language) {
        index = new WeakMap();
        language = lang;
        last = undefined;
      }
      const key = normalize(query.trim());
      if (key !== last) {
        result = !key ? rows : rows.filter(row => {
          if (matches) return matches(row, key, lang);
          if (!index.has(row)) index.set(row, normalize(text(row, lang)));
          return index.get(row).includes(key);
        });
        last = key;
      }
      return result;
    };
  }

  // Preserve catalogue order. Facet counts can exclude their own predicate.
  function filters(rules) {
    const entries = Object.entries(rules);
    return (rows, state, except) => rows.filter(row => {
      for (const [key, test] of entries)
        if (key !== except && !test(row, state, except)) return false;
      return true;
    });
  }

  const inPeriod = (row, state) => row.periods.some(id => state.eras.has(id));

  // Nearest-centroid clustering in world pixels. The original row order breaks
  // ties. A cell is one radius wide, so only nine cells can contain a match.
  function groups(rows, project, distance) {
    if (!Number.isFinite(distance) || distance <= 0) throw RangeError("Expected positive radius");
    const limit = distance * distance;
    const grid = new Map();
    const active = new Set();
    function insert(group) {
      const key = Math.floor(group.x / distance) + "," + Math.floor(group.y / distance);
      if (!grid.has(key)) grid.set(key, new Set());
      group.cell = grid.get(key);
      group.cell.add(group);
    }
    function consider(a, b) {
      if (a.order >= b.order) return;
      const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (d < a.best || (d === a.best && a.next && b.order < a.next.order)) {
        a.best = d;
        a.next = b;
      }
    }
    function nearest(a) {
      a.best = limit;
      a.next = null;
      const x = Math.floor(a.x / distance), y = Math.floor(a.y / distance);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const cell = grid.get((x + i) + "," + (y + j));
        if (cell) for (const b of cell) consider(a,b);
      }
    }
    for (const site of rows) {
      const {x,y} = project(site.coords);
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw RangeError("Invalid projection");
      const group = {x,y,sites:[site],order:active.size};
      active.add(group);
      insert(group);
    }
    for (const a of active) nearest(a);
    for (;;) {
      let first;
      for (const a of active) if (a.next && (!first || a.best < first.best)) first = a;
      if (!first) return Array.from(active, ({x,y,sites}) => ({x,y,sites}));
      const second = first.next;
      first.cell.delete(first);
      second.cell.delete(second);
      active.delete(second);
      const ratio = second.sites.length / (first.sites.length + second.sites.length);
      first.x += (second.x - first.x) * ratio;
      first.y += (second.y - first.y) * ratio;
      for (const site of second.sites) first.sites.push(site);
      insert(first);
      // Only these two centroids changed. Cached unrelated pairs remain valid.
      for (const a of active) {
        if (a === first || a.next === first || a.next === second) nearest(a);
        else consider(a, first);
      }
    }
  }

  // Only a real popup (or the accessible fallback) commits the selection.
  // Each deferred action is single use and belongs to one map instance.
  function selection({state, highlight, opened, closed}) {
    let revision = 0;
    function cancel() { revision++; }
    function defer(action) {
      const ticket = ++revision;
      return () => {
        if (ticket !== revision) return;
        cancel();
        action();
      };
    }
    function open(id) {
      cancel();
      const old = state.selectedId;
      if (old && old !== id) highlight(old, false);
      state.selectedId = id;
      highlight(id, true);
      opened(id);
    }
    function close(id) {
      if (id !== state.selectedId) return;
      cancel();
      state.selectedId = null;
      highlight(id, false);
      closed(id);
    }
    return {opened:open, closed:close, defer, cancel};
  }

  // Register the history hook before Leaflet's toggle. Selection is driven
  // solely by popup events, including a second tap and programmatic closes.
  function markers(rows, {create, content, options, before, opened, closed}) {
    const result = Object.create(null);
    for (const site of rows) {
      const {id} = site;
      if (typeof id !== "string" || !id || Object.hasOwn(result,id))
        throw Error("Missing or duplicate marker ID: " + id);
      const marker = create(site);
      if (before) marker.on("click", () => before(id));
      marker.bindPopup(() => content(site), {...options});
      marker.on("popupopen", () => opened(id));
      marker.on("popupclose", () => closed(id));
      result[id] = marker;
    }
    return result;
  }

  // No camera methods. The actual layer is authoritative: deep links can add
  // a marker outside the last render, for example when expanding a cluster.
  function syncMarkers({rows, visible, markers, layer, selectedId, close, style}) {
    const keep = new Set(visible.map(s => s.id));
    for (const site of rows) {
      const marker = markers[site.id], shown = layer.hasLayer(marker);
      if (style) style(site,marker);
      if (keep.has(site.id)) {
        if (!shown) layer.addLayer(marker);
      } else if (shown) {
        if (selectedId === site.id) close();
        layer.removeLayer(marker);
      }
    }
  }

  function esriLayers(L) {
    const layer = (service, credit) => L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/" + service + "/MapServer/tile/{z}/{y}/{x}",
      {maxZoom:19, attribution:"Tiles © Esri — " + credit});
    return {topo:layer("World_Topo_Map","Esri, USGS, NOAA"),
      sat:layer("World_Imagery","Maxar, Earthstar Geographics")};
  }

  function basemaps(L, map, layers, labels) {
    const keys = Object.keys(layers);
    let current = keys[0];
    layers[current].addTo(map);
    const control = L.DomUtil.create("div", "basemap-control");
    control.id = "basemap-control";
    L.DomEvent.disableClickPropagation(control);
    const Control = L.Control.extend({
      options:{position:"topright"},
      onAdd() { return control; }
    });
    map.addControl(new Control());
    function select(key) {
      if (!Object.hasOwn(layers,key)) throw Error("Unknown basemap: " + key);
      if (current === key) return;
      if (layers[current] !== layers[key]) {
        map.removeLayer(layers[current]);
        layers[key].addTo(map);
      }
      current = key;
      const classes = map.getContainer().classList;
      classes.toggle("map-base-sat", key === "sat");
      classes.toggle("map-base-light", key === "light" && layers.light === layers.topo);
      render();
    }
    function render() {
      const names = labels();
      control.replaceChildren();
      for (const key of keys) {
        const btn = control.ownerDocument.createElement("button");
        btn.type = "button";
        btn.className = "basemap-btn" + (key === current ? " active" : "");
        btn.textContent = names[key];
        btn.setAttribute("aria-pressed", String(key === current));
        btn.onclick = () => select(key);
        control.appendChild(btn);
      }
    }
    return {get current() {return current;}, render, select};
  }

  return Object.freeze({fragment, search, filters, inPeriod, groups, selection, markers, syncMarkers, esriLayers, basemaps});
})();

if (typeof module === "object" && module.exports) module.exports = StrataMap;
