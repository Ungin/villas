// Shared Leaflet behaviour for the two Israel views only.
const ILMap = (() => {
  function basemaps(map,data,translations){
    const BASEMAPS = {
      topo: L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19, attribution: "Tiles © Esri — Esri, USGS, NOAA" }
      ),
      sat: L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        { maxZoom: 19, attribution: "Tiles © Esri — Maxar, Earthstar Geographics" }
      ),
      light: L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
        { maxZoom: 20, subdomains: "abcd", attribution: "© OpenStreetMap · © CARTO" }
      )
    };

    let currentBase = "topo";
    BASEMAPS[currentBase].addTo(map);
    map.fitBounds(L.latLngBounds(data.map(s => s.coords)).pad(0.06));

    const BasemapControl = L.Control.extend({
      options: { position: "topright" },
      onAdd() {
        const div = L.DomUtil.create("div", "basemap-control");
        div.id = "basemap-control";
        L.DomEvent.disableClickPropagation(div);
        return div;
      }
    });
    map.addControl(new BasemapControl());

    function renderBasemapControl() {
      const div = document.getElementById("basemap-control");
      div.innerHTML = "";
      for (const key of ["topo", "sat", "light"]) {
        const btn = document.createElement("button");
        btn.className = "basemap-btn" + (key === currentBase ? " active" : "");
        btn.textContent = translations().basemaps[key];
        btn.onclick = () => {
          if (key === currentBase) return;
          map.removeLayer(BASEMAPS[currentBase]);
          currentBase = key;
          document.getElementById("map").classList.toggle("map-base-sat", key === "sat");
          BASEMAPS[key].addTo(map);
          renderBasemapControl();
        };
        div.appendChild(btn);
      }
    }
    return renderBasemapControl;
  }

  function labels(data,markers,layer,selected,priority){
    const kept=[];
    const items=[];
    for(const site of data){
      const m=markers[site.id];
      if(!layer.hasLayer(m))continue;
      const el=m.getTooltip()?.getElement();
      if(!el)continue;
      el.style.display="";
      items.push({site,el});
    }
    const score=s=>s.id===selected?100:IL.hubZoom.has(s.id)?50:priority(s);
    items.sort((a,b)=>score(b.site)-score(a.site));
    for(const {el} of items){
      const r=el.getBoundingClientRect();
      if(!r.width)continue;
      if(kept.some(k=>r.left<k.right+6 && r.right>k.left-6 && r.top<k.bottom+6 && r.bottom>k.top-6))
        el.style.display="none";
      else kept.push(r);
    }
  }

  function install({map,data,markers,layer,state,arch,visible,refresh,declutter,select}){
    const small=window.matchMedia("(max-width:880px)");
    const viewport=map.getContainer();
    const dock=map.createPane("israelCards",viewport);
    dock.classList.add("il-pane");
    const byId=new Map(data.map(s=>[s.id,s]));
    let research=false,flight=0;
    function sync(){
      const place=byId.get(state.selectedId);
      viewport.classList.toggle("il-reading",!!place);
      if(!place || !small.matches)return;
      const point=map.latLngToContainerPoint(place.coords);
      const h=viewport.clientHeight-dock.offsetHeight,w=viewport.clientWidth;
      const dx=point.x<28 || point.x>w-28?point.x-w/2:0;
      const dy=point.y<24 || point.y>h-42?point.y-(h-16)/2:0;
      if(dx||dy)map.panBy([dx,dy],{animate:false});
    }
    function configure(){
      for(const marker of Object.values(markers)){
        const pop=marker.getPopup();
        pop.options.className="il-card";
        pop.options.autoPan=!small.matches;
        pop.options.pane=small.matches?"israelCards":"popupPane";
        if(pop.isOpen()){
          pop.getPane().append(pop.getElement());
          pop.update();
        }
      }
      sync();
    }
    function redraw(vis=visible()){
      const keep=new Set(IL.displayed(vis,map.getZoom(),state.selectedId).map(s=>s.id));
      for(const site of data){
        const marker=markers[site.id],shown=layer.hasLayer(marker);
        if(arch && IL.group(site) && site.id!==state.selectedId)
          marker.setRadius(map.getZoom()===15?5.5:8);
        if(keep.has(site.id)){
          if(!shown)layer.addLayer(marker);
        }else if(shown){
          if(state.selectedId===site.id)map.closePopup();
          layer.removeLayer(marker);
        }
      }
      declutter();
    }
    const quick=document.getElementById("il-region");
    function regions(){
      const ru=state.lang==="ru";
      quick.setAttribute("aria-label",ru?"Выбрать район на карте эпох":"Select area on the period map");
      const first=arch?(ru?"Весь Израиль":"All Israel"):(ru?"Побережье Шарона на карте эпох →":"Sharon on the period map →");
      quick.innerHTML='<option value="">'+first+'</option>'+
        Object.entries(IL.zones).map(([key,z])=>{
          const count=IL.places.filter(p=>IL.inZone(p,key)).length;
          return '<option value="'+key+'"'+(arch && key===state.zone?' selected':'')+'>'+z[state.lang]+' · '+count+'</option>';
        }).join("");
      quick.dataset.active=String(!!state.zone);
    }
    function focus(key="caesarea"){
      ++flight;
      map.closePopup();
      if(arch){
        state.zone=key;
        state.q="";
        document.getElementById("search").value="";
        refresh();
      }
      document.getElementById("sidebar").classList.remove("open");
      const points=data.filter(s=>IL.inZone(s,key)).map(s=>s.coords);
      if(key==="caesarea")map.setView([32.5038,34.8954],15);
      else if(key==="apollonia")map.setView([32.19372,34.80725],16);
      else if(points.length)map.fitBounds(L.latLngBounds(points).pad(.08),{padding:[24,42],maxZoom:16});
      redraw();
      history.replaceState(null,"",key?"#"+key:location.pathname+location.search);
    }
    quick.onchange=()=>{
      if(arch)focus(quick.value);
      else if(quick.value)location.href="sites.html#"+quick.value;
    };
    function open(id,pan){
      const place=byId.get(id),m=markers[id];
      if(!place||!visible().some(s=>s.id===id))return;
      const token=++flight;
      const show=()=>{
        if(token!==flight||!visible().some(s=>s.id===id))return;
        ++flight;
        if(!layer.hasLayer(m))layer.addLayer(m);
        m.openPopup();
      };
      const target=IL.byId.get(id);
      if(target){
        // Resolve group membership synchronously before opening a child popup.
        map.closePopup();
        if(pan){
          const zoom=target.parent||target.overview?Math.max(map.getZoom(),17)
            : IL.hubZoom.has(id)?14:Math.max(map.getZoom(),14);
          map.setView(place.coords,zoom);
        }
        redraw();show();return;
      }
      if(!pan){show();return}
      map.flyTo(place.coords,Math.max(map.getZoom(),arch?12:13),{duration:0.65});
      map.once("moveend",show);
      setTimeout(()=>{map.off("moveend",show);show()},820);
    }
    function attach(id){
      const el=markers[id]?.getPopup().getElement();
      if(!el)return;
      function panel(){
        el.querySelectorAll("[data-il-panel]").forEach(b=>b.setAttribute("aria-pressed",String(research===(b.dataset.ilPanel==="research"))));
        el.querySelectorAll("[data-il-content]").forEach(body=>{
          body.hidden=research!==(body.dataset.ilContent==="research");
          if(!body.hidden && research)ILCards.sizes(body,state.lang);
        });
      }
      el.querySelectorAll("[data-il-panel]").forEach(b=>b.onclick=()=>{research=b.dataset.ilPanel==="research";panel()});
      if(arch){
        const btn=el.querySelector("[data-il-focus]");
        if(btn)btn.onclick=e=>{e.preventDefault();focus(btn.dataset.ilFocus)};
        el.querySelectorAll("[data-il-id]").forEach(a=>a.onclick=e=>{
          // A filtered-out relative may still be visited via its canonical deep link.
          e.preventDefault();
          const next=a.dataset.ilId;
          if(!visible().some(s=>s.id===next)){
            state.q="";document.getElementById("search").value="";
            state.unescoOnly=false;document.getElementById("f-unesco").checked=false;
            state.eras=new Set(PERIODS.map(p=>p.id));refresh();
          }
          select(next);
        });
      }
      panel();sync();
    }
    small.addEventListener("change",configure);
    map.on("resize",sync);
    map.on("zoomend",()=>redraw());
    map.on("moveend",declutter);
    map.on("popupclose",()=>requestAnimationFrame(()=>redraw()));
    map.on("popupopen",()=>{++flight});
    map.on("dragstart",()=>{++flight});
    configure();
    return {regions,redraw,focus,open,attach,sync,isResearch:()=>research};
  }
  return {basemaps,labels,install};
})();
