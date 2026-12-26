"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const load = require("../research/israel/check-ui.cjs");
const {build} = require("../scripts/site-inputs.cjs");
const {from} = require("../scripts/build-site.cjs");
const path = require("node:path");
const root = from(path.resolve(__dirname,".."));
const settle = () => new Promise(resolve => setImmediate(resolve));

const maps = [
  ["israel","sites.html","A-4093","kiryat-nordau"],
  ["israel","villas.html","Ibreika","ibreika-villa"],
  ["bodrum","bodrum.html","YALIKAVAK","geris-burgaztepe"],
  ["pontus","pontus.html","Пантикапей","pantikapaion"]
];
for (const [id,page,query,target] of maps) {
  test(page + ": shared controls, filters and Leaflet popup lifecycle", async () => {
    const {files} = build(id,root);
    assert(files.get("engine/map.js").equals(root("engine/map.js")));
    const read = name => files.get(name).toString("utf8");
    for (const [lang,width] of [["en",384],["ru",1280]]) {
      const {w,one,all,run,errors} = await load(page,"?lang="+lang,width,{probe:true,read});
      try {
        assert.deepEqual(errors,[]);
        assert.equal(all('script[src^="engine/map.js?"]').length,1);
        const {map,markers,markerLayer,state} = run("({map,markers,markerLayer,state})");
        const search = q => {
          one("#search").value = q;
          one("#search").dispatchEvent(new w.Event("input"));
        };
        const ids = () => Array.from(run("visibleSites()"),s=>s.id);
        const allIds = ids();
        assert.equal(Object.keys(markers).length,allIds.length);
        const marker = markers[target];
        assert(marker,target);
        map.setView(marker.getLatLng(),19,{animate:false});
        const view = () => [map.getCenter().lat,map.getCenter().lng,map.getZoom()];
        const initial = view();
        const moves = [];
        const movement = event => moves.push(event.type);
        map.on("movestart zoomstart",movement);
        search(query);
        assert(ids().includes(target),query);
        assert(ids().length < allIds.length);
        assert(markerLayer.hasLayer(marker));
        if (id === "bodrum") {
          const before = ids();
          search("Yalıkavak");
          assert.deepEqual(ids(),before);
        }
        search("zz-no-match-8473");
        assert.deepEqual(ids(),[]);
        assert.equal(markerLayer.getLayers().length,0);
        search("");
        assert.deepEqual(ids(),allIds);
        assert.deepEqual(view(),initial);
        assert.deepEqual(moves,[]);
        map.off("movestart zoomstart",movement);

        const buttons = () => all(".basemap-btn");
        const active = () => buttons().findIndex(b=>b.getAttribute("aria-pressed")==="true");
        assert.equal(active(),0);
        buttons()[1].click();
        assert(one("#map").classList.contains("map-base-sat"));
        buttons()[2].click();
        assert.equal(active(),2);
        assert.equal(one("#map").classList.contains("map-base-light"),id==="israel");
        w.VRNav.setLang(lang==="ru"?"en":"ru");
        assert.equal(active(),2);
        if (id === "bodrum") {
          const saved=view();
          run('BODRUM_ARCH.open("hal")');
          assert.equal(active(),1);
          run("BODRUM_ARCH.exit()");
          assert.equal(active(),2);
          assert.deepEqual(view(),saved);
        }
        buttons()[0].click();
        assert.equal(active(),0);

        const lifecycle=[];
        marker.on("popupopen popupclose",e=>lifecycle.push(e.type));
        const click = () => marker.fire("click",{latlng:marker.getLatLng()});
        click();
        assert.equal(state.selectedId,target);
        assert(marker.isPopupOpen());
        click();
        // Leaflet paths reposition on a second tap. Icon markers toggle closed.
        if (marker instanceof w.L.Path) {
          assert.deepEqual(lifecycle,["popupopen"]);
          assert.equal(state.selectedId,target);
          map.closePopup();
        }
        assert.equal(state.selectedId,null);
        assert(!marker.isPopupOpen());
        click();
        search("zz-no-match-8473");
        await settle();
        assert.equal(state.selectedId,null);
        assert(!markerLayer.hasLayer(marker));
        assert.deepEqual(lifecycle,["popupopen","popupclose","popupopen","popupclose"]);
        assert.deepEqual(errors,[]);
      } finally {
        await settle();
        w.close();
      }
    }
  });
}
