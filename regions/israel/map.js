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
      )
    };

    // Light mode restyles only the terrain tiles. No extra provider or API key.
    BASEMAPS.light=BASEMAPS.topo;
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
        btn.setAttribute("aria-pressed",String(key===currentBase));
        btn.onclick = () => {
          if (key === currentBase) return;
          if(BASEMAPS[key]!==BASEMAPS[currentBase]){
            map.removeLayer(BASEMAPS[currentBase]);
            BASEMAPS[key].addTo(map);
          }
          currentBase = key;
          const viewport=map.getContainer();
          viewport.classList.toggle("map-base-sat",key==="sat");
          viewport.classList.toggle("map-base-light",key==="light");
          renderBasemapControl();
        };
        div.appendChild(btn);
      }
    }
    return renderBasemapControl;
  }

  // Anchor each tooltip to the right. Flipping with a margin leaves Leaflet's
  // positioning transform intact, including during zoom animations.
  const labelGap=14;
  const overviewNames={
    "caesarea-maritima":["Кесария","Caesarea"],
    "apollonia-arsuf":["Аполлония","Apollonia"],
    "apollonia-roman-villa":["Вилла Аполлонии","Apollonia villa"],
    "hadera-press":["Маслодавильня","Oil press"],
    "hadera-winepress":["Чан винодельни","Winepress vat"],
    "mikhmoret-road":["Дорога к гавани","Harbour road"],
    "kfar-yona-olive":["Пресс Кфар-Йоны","Kfar Yona press"],
    "kfar-yona-fire":["Следы пожара","Burnt layer"],
    "taninim-dam":["Плотина Таниним","Taninim dam"],
    "kfar-saba-garden":["Сад Кфар-Савы","Kfar Saba garden"],
    "kfar-saba-tzabar":["Дома на ха-Цабар","Ha-Tzabar houses"],
    "kfar-saba-weight":["Стеклянная гирька","Glass weight"],
    "kfar-saba-eshkol":["Пол у тротуара","Street-side floor"],
    "kfar-saba-millstone":["Жернов","Millstone"],
    "kfar-saba-mor":["Полы на улице Мор","Mor Street floors"],
    "ibreika-villa":["Ибрейка · мозаики","Ibreika · mosaics"],
    "ibreika-west-wine":["Западная винодельня","Western winepress"],
    "ibreika-east-wine":["Восточная винодельня","Eastern winepress"],
    "ibreika-pebbles":["Ибрейка · галька","Ibreika · pebbles"],
    "ibreika-dinars":["Ибрейка · динары","Ibreika · dinars"],
    "ibreika-press-bed":["Основание пресса","Press bed"],
    "ibreika-east-b":["Ибрейка · керамика","Ibreika · pottery"],
    "ibreika-b2":["Ибрейка · B2","Ibreika · B2"],
    "ibreika-road":["Римская дорога","Roman road"],
    "bet-eliezer-pool":["Рыбный бассейн","Fish pool"],
    "apollonia-east":["Ноф-Ям","Nof Yam"],
    "umm-khalid-zvi-alon":["Стекло Умм-Халида","Umm Khalid glass"],
    "umm-khalid-quarry":["Каменоломня","Quarry"],
    "netanya-agam-3":["Агам-3 · печь","Agam 3 · kiln"],
    "ramat-poleg-flint":["Мастерская Полега","Poleg workshop"],
    "kiryat-nordau":["Кирьят-Нордау","Kiryat Nordau"],
    "netanya-mosaic":["Нетания · мозаика","Netanya mosaic"],
    "netanya-anchors":["Каменные якоря","Stone anchors"],
    "netanya-iron-anchors":["Железные якоря","Iron anchors"],
    "umm-khalid-roman-villa":["Вилла Умм-Халида","Umm Khalid villa"]
  };
  function labelText(site,lang,zoom){
    const full=site.name[lang];
    if(zoom>=14 && !IL.inZone(site,"netanya"))return full;
    return overviewNames[site.id]?.[lang==="ru"?0:1] || full.split(" · ")[0];
  }
  function placeLabel(x,y,w,h,leftFirst,bounds,blocks){
    for(const left of [leftFirst,!leftFirst]){
      const l=left?x-labelGap-w:x+labelGap, t=y-h/2;
      const rect={left:l,right:l+w,top:t,bottom:t+h};
      if(l<bounds.left+3 || rect.right>bounds.right-3 ||
         t<bounds.top+3 || rect.bottom>bounds.bottom-3)continue;
      if(blocks.some(b=>l<b.right+3 && rect.right>b.left-3 && t<b.bottom+3 && rect.bottom>b.top-3))continue;
      return {rect,shift:left?-w-2*labelGap:0};
    }
    return null;
  }
  function labels(map,lang,data,markers,layer,selected,priority){
    const items=[];
    for(const site of data){
      const m=markers[site.id];
      if(!layer.hasLayer(m))continue;
      const el=m.getTooltip()?.getElement();
      if(!el || !el.classList.contains("map-label"))continue;
      const title=labelText(site,lang,map.getZoom());
      if(el.textContent!==title)el.textContent=title;
      items.push({site,el});
    }
    if(!items.length)return;
    const viewport=map.getContainer(),bounds=viewport.getBoundingClientRect();
    const blocks=[];
    for(const el of [...viewport.querySelectorAll(".leaflet-control,.il-bundle"),document.getElementById("filter-toggle"),document.getElementById("sidebar-toggle"),document.getElementById("trip-toggle"),document.getElementById("map-feature")]){
      const r=el?.getBoundingClientRect();
      if(r?.width && r.height)blocks.push(r);
    }
    // Read geometry before writing any margins to avoid repeated forced layout.
    for(const item of items){
      const pt=map.latLngToContainerPoint(item.site.coords);
      const x=bounds.left+pt.x, y=bounds.top+pt.y;
      const {width,height}=item.el.getBoundingClientRect();
      Object.assign(item,{x,y,width,height});
      blocks.push({left:x-10,right:x+10,top:y-10,bottom:y+10});
    }
    const score=s=>s.id===selected?100:IL.hubZoom.has(s.id)?50:priority(s);
    items.sort((a,b)=>score(b.site)-score(a.site));
    for(const {el,x,y,width,height} of items){
      const pos=width && height && placeLabel(x,y,width,height,el.classList.contains("prefer-left"),bounds,blocks);
      el.style.visibility=pos?"visible":"hidden";
      if(pos){
        el.style.marginLeft=pos.shift+"px";
        blocks.push(pos.rect);
      }
    }
  }

  const preferLeft=new Set(["netanya-iron-anchors","umm-khalid-roman-villa","netanya-anchors","netanya-mosaic",
    "tel-poleg","tel-mikhmoret","caesarea-promontory-palace","caesarea-governor-baths","caesarea-harbour",
    "caesarea-public-baths","caesarea-birds-mosaic","caesarea-eastern-hippodrome"]);
  function bindTooltips(data,markers,lang){
    for(const site of data){
      const marker=markers[site.id];
      marker.unbindTooltip();
      marker.bindTooltip(site.name[lang],{permanent:true,direction:"right",offset:[labelGap,0],
        className:preferLeft.has(site.id)?"map-label prefer-left":"map-label",interactive:false});
    }
  }

  function install({map,data,markers,layer,state,arch,visible,refresh,declutter,select,reset,renderList}){
    const small=window.matchMedia("(max-width:880px)");
    const viewport=map.getContainer();
    const dock=map.createPane("israelCards",viewport);
    dock.classList.add("il-pane");
    const byId=new Map(data.map(s=>[s.id,s]));
    let research=false,flight=0;
    const explore=ILExplore.setup({map,data,state,arch,visible,select,reset,focus});
    const bundles=arch && L.layerGroup().addTo(map);
    function pins(vis){
      const z=map.getZoom();
      // Zoom in to the excavation plans using the catalogue's parent/sector rules.
      const rows=bundles && z<16?vis:IL.displayed(vis,z,state.selectedId);
      if(!bundles)return rows;
      bundles.clearLayers();
      if(z>=19)return rows;
      const singles=rows.filter(s=>s.id===state.selectedId);
      const rest=rows.filter(s=>s.id!==state.selectedId);
      const groups=ILExplore.groups(rest,c=>map.project(c,z),z<=11?39:z<=14?32:21);
      for(const {x,y,sites} of groups){
        if(sites.length===1){singles.push(sites[0]);continue}
        const n=sites.length;
        const title=(state.lang==="ru"?"Приблизить · мест в группе ":"Zoom to sites · ")+n;
        const icon=L.divIcon({className:"il-bundle",html:"<span>"+n+"</span>",iconSize:[36,36],iconAnchor:[18,18]});
        const pin=L.marker(map.unproject([x,y],z),{icon,title,keyboard:true});
        pin.on("click",()=>{
          map.closePopup();
          explore.frame(sites.map(s=>s.coords),19);
          if(map.getZoom()<=z)map.setView(pin.getLatLng(),z+1,{animate:false});
        });
        bundles.addLayer(pin);
        pin.getElement().setAttribute("aria-label",title);
      }
      return singles;
    }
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
      explore.render(vis);
      const keep=new Set(pins(vis).map(s=>s.id));
      for(const site of data){
        const marker=markers[site.id],shown=layer.hasLayer(marker);
        if(arch && site.id!==state.selectedId){
          const p=IL.byId.get(site.id);
          if(IL.group(site)||p?.sector){
            const threshold=IL.hubZoom.get(p?.parent) || p?.minZoom || 18;
            marker.setRadius(map.getZoom()<=threshold?5.5:8);
          }
        }
        if(keep.has(site.id)){
          if(!shown)layer.addLayer(marker);
        }else if(shown){
          if(state.selectedId===site.id)map.closePopup();
          layer.removeLayer(marker);
        }
      }
      declutter();
    }
    // Area links change the viewport only. Keep all other places and counts available.
    function focus(key="caesarea",closeUp=false){
      ++flight;
      map.closePopup();
      if(arch)state.areaHash="#"+key;
      document.getElementById("sidebar").classList.remove("open");
      const vis=visible();
      const points=vis.filter(s=>IL.inZone(s,key)).map(s=>s.coords);
      explore.render(vis);
      renderList(vis);
      document.getElementById("site-list").scrollTop=0;
      if(key==="caesarea")map.setView([32.5038,34.8954],15);
      else if(key==="apollonia" && closeUp)map.setView([32.1931,34.8071],16);
      else if(points.length)explore.frame(points);
      redraw();
      history.replaceState(null,"","#"+key);
    }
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
          const zoom=target.parent||target.overview||target.mark?Math.max(map.getZoom(),(target.minZoom||16)+1)
            : IL.hubZoom.has(id)?14:Math.max(map.getZoom(),14);
          map.setView(place.coords,zoom,{animate:false});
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
        if(btn)btn.onclick=e=>{e.preventDefault();e.stopPropagation();focus(btn.dataset.ilFocus,true)};
        el.querySelectorAll("[data-il-id]").forEach(a=>a.onclick=e=>{
          // Refresh can detach this link before the click reaches Leaflet.
          // Otherwise the map treats it as a background click and closes the new card.
          e.preventDefault();
          e.stopPropagation();
          const next=a.dataset.ilId;
          if(!visible().some(s=>s.id===next)){
            const key=IL.collectionKey(state.areaHash?.slice(1));
            if(key && !IL.inZone({id:next},key))state.areaHash="";
            state.q=key && state.areaHash?IL.zones[key][state.lang]:"";
            document.getElementById("search").value=state.q;
            state.unescoOnly=false;document.getElementById("f-unesco").checked=false;
            state.eras=new Set(PERIODS.map(p=>p.id));
            state.guide=ILGuide.defaults();
            refresh();
          }
          select(next);
        });
      }
      explore.attach(el,byId.get(id));
      panel();sync();
    }
    small.addEventListener("change",configure);
    map.on("resize",()=>{sync();declutter()});
    document.fonts?.ready.then(declutter);
    map.on("zoomend",()=>redraw());
    map.on("moveend",declutter);
    let queued=false;
    function schedule(){
      if(queued)return;
      queued=true;
      requestAnimationFrame(()=>{queued=false;redraw()});
    }
    map.on("popupclose",schedule);
    map.on("popupopen",()=>{
      ++flight;
      if(bundles)schedule();
    });
    map.on("dragstart",()=>{++flight});
    configure();
    return {redraw,focus,open,attach,sync,frame:explore.frame,isResearch:()=>research};
  }
  return {basemaps,labelGap,bindTooltips,labels,install};
})();
