"use strict";
// Simplified readings of Bargfeldt's fig. 1, report 2023, checked against the
// SDU city-wall plan. Source pixels and repeatable grid checks in research/bodrum.
const HAL_TRACES = [
  {id:"wall",title:["Западная стена","Western wall"],site:"hal-myndos",source:"halWall",ink:"#ffb66d",
    paths:[[[37.0342,27.41227],[37.03429,27.41291],[37.03544,27.41297],[37.03731,27.41352]],
      [[37.03787,27.41373],[37.03863,27.41422],[37.04106,27.41626],[37.04301,27.41776],[37.04288,27.41995],[37.04253,27.42096]]]},
  {id:"street",title:["Главная улица","Main street"],site:"hal-myndos",source:"halMaus",ink:"#76eef7",
    paths:[[[37.03761,27.41357],[37.03796,27.422],[37.03808,27.42478]]]},
  {id:"terrace",title:["Терраса Мавзолея","Mausoleum terrace"],site:"hal-mausoleum",source:"halMaus",ink:"#ffe379",polygon:true,
    paths:[[[37.03796,27.422],[37.03808,27.42472],[37.03714,27.42477],[37.03703,27.42205]]]}
];

const BODRUM_ARCH = (() => {
  const control=L.control({position:"topright"});
  const panel=L.DomUtil.create("div");
  panel.id="bd-arch";
  control.onAdd=()=>panel;
  control.addTo(map);
  L.DomEvent.disableClickPropagation(panel);
  L.DomEvent.disableScrollPropagation(panel);
  panel.addEventListener("keydown",e=>e.stopPropagation());
  const ink=L.layerGroup().addTo(map);
  const scale=L.control.scale({imperial:false,position:"bottomleft"});
  const projects=["hal","pedasa","south","myndos"];
  const hidden=new Set();
  const t=(ru,en)=>state.lang==="ru"?ru:en;
  const relevant=(area,sites)=>sites.filter(s=>s.area===area &&
    (area!=="south" || TERMERA_PLAN.includes(s.id)));
  let active="", bookmark=null, folded=false, opacity=85;
  // This selector drives the same era filter as the sidebar. Preserve a
  // prior custom selection and never undo a subsequent manual sidebar edit.
  let previous=null;
  const phases={
    classical:["Ворота, улица и терраса относятся к планировке города Мавсола.","Gate, street and terrace belong to the city plan of Maussollos."],
    hellenistic:["В каталоге SDU к эллинизму отнесены театр и источник Салмакиды.","SDU assigns the theatre and Salmakis Fountain to the Hellenistic period."],
    roman:["На востоке располагался стадион. За Миндскими воротами со II века рос некрополь.","The stadium lay to the east. The cemetery outside the Myndos Gate developed from the 2nd century AD."],
    "late-antique":["Мозаики V века связывают дом Харидема и террасу на Зефирионе. На западе ещё использовали некрополь.","Fifth-century mosaics survive at Charidemos’ house and on Zephyrion. The western cemetery was still in use."]
  };
  function setEras(ids) {
    state.eras=new Set(ids);
    renderPeriodFilter();
    applyFilters();
  }
  function restoreEras() {
    if(!previous) return;
    const saved=previous;
    previous=null;
    setEras(saved);
  }
  for(const id of ["pf-all","pf-none","period-filter"]) {
    document.getElementById(id).addEventListener("click",()=>{previous=null;},true);
  }
  function base(key) {
    if(key===currentBase) return;
    map.removeLayer(BASEMAPS[currentBase]);
    currentBase=key;
    BASEMAPS[key].addTo(map);
    document.getElementById("map").classList.toggle("map-base-sat",key==="sat");
    renderBasemapControl();
  }
  function centre(id,subset) {
    const matches=relevant(active,visibleSites()).filter(s=>!subset || subset.includes(s.id));
    if(!matches.length) return;
    const points=matches.map(s=>s.coords);
    if(active==="hal" && state.eras.has("classical") && matches.some(s=>s.id==="hal-myndos"))
      points.push(...HAL_TRACES[0].paths.flat());
    const size=map.getSize(), side=!folded && size.x>700;
    const opts={animate:false,paddingTopLeft:[38,76],paddingBottomRight:[side?277:38,111],maxZoom:17};
    const target=matches.find(s=>s.id===id);
    const bounds=map.getContainer().getBoundingClientRect();
    const controlBox=panel.getBoundingClientRect();
    const below=controlBox.bottom-bounds.top+20;
    if(!side && size.y>below+220) opts.paddingTopLeft[1]=below;
    if(target) map.setView(target.coords,16,{animate:false});
    else map.fitBounds(points,opts);
    if(active==="south" && side && !target) return;
    // Leave room for labels reaching into the panel on portrait displays.
    const pins=(target?[target]:matches).map(s=>map.latLngToContainerPoint(s.coords));
    const near=pins.filter(p=>p.x+185>controlBox.left-bounds.left);
    if(!near.length) return;
    const required=below-Math.min(...near.map(p=>p.y));
    const space=size.y-125-Math.max(...pins.map(p=>p.y));
    const shift=Math.floor(Math.min(required,space));
    if(shift>0) map.panBy([0,-shift],{animate:false});
  }
  // Keep previously shared links working.
  const westHash="#termera-west", valleyHash="#termera-valley";
  const burialHash="#termera-necropolis", towersHash="#termera-towers";
  const valleyKeys=TERMERA_PLAN.filter(key=>!TERMERA_HILL.includes(key) && !TERMERA_BURIALS.includes(key));
  const planLink=()=>[westHash,valleyHash,burialHash,towersHash].includes(location.hash);
  function openWest() {
    if(!relevant("south",visibleSites()).length) return;
    history.replaceState(null,"",westHash);
    open("south");
  }
  function clearWestLink() {
    if(planLink()) history.replaceState(null,"",location.pathname+location.search);
  }
  function open(area="hal",id) {
    if(area!=="south") clearWestLink();
    if(!projects.includes(area)) return;
    if(!active) {
      bookmark={base:currentBase,centre:map.getCenter(),zoom:map.getZoom()};
      scale.addTo(map);
      scale.getContainer().classList.add("bd-scale");
      base("sat");
    }
    map.closePopup();
    if(area!==active) restoreEras();
    active=area;
    folded=false;
    render();
    if(active!=="south" || id) return centre(id);
    const available=new Set(relevant(active,visibleSites()).map(s=>s.id));
    if(location.hash===towersHash && available.has("termera-watch")) {
      map.setView(SITE_BY_ID["termera-watch"].coords,17,{animate:false});
      // Re-rendering the panel removes the clicked control. Finish the click
      // before Leaflet opens the popup and the shared engine updates its hash.
      requestAnimationFrame(()=>{
        if(active!=="south" || location.hash!==towersHash) return;
        select("termera-watch",{pan:false});
        if(state.selectedId==="termera-watch") history.replaceState(null,"",towersHash);
      });
      return;
    }
    const subset=location.hash===valleyHash?valleyKeys:location.hash===burialHash?TERMERA_BURIALS:TERMERA_HILL;
    centre(null,subset.some(key=>available.has(key))?subset:null);
  }
  function exit(restore=true) {
    if(!active) return;
    map.closePopup();
    active="";
    clearWestLink();
    restoreEras();
    ink.clearLayers();
    scale.remove();
    base(bookmark.base);
    if(restore) map.setView(bookmark.centre,bookmark.zoom,{animate:false});
    render();
  }
  function traces() {
    const ids=new Set(visibleSites().map(s=>s.id));
    return active==="hal" && state.eras.has("classical") ?
      HAL_TRACES.filter(row=>ids.has(row.site)) : [];
  }
  function draw() {
    ink.clearLayers();
    if(active==="south") {
      for(const s of relevant(active,visibleSites())) {
        if(s.precision!=="area") continue;
        L.circle(s.coords,{radius:TERMERA_BURIALS.includes(s.id)?200:TERMERA_HILL.includes(s.id)?55:100,color:"#ffdd90",
          weight:1.6,dashArray:"4 5",fillOpacity:.08,interactive:false}).addTo(ink);
      }
      return;
    }
    if(active!=="hal" || !opacity) return;
    const alpha=opacity/100;
    for(const row of traces()) {
      if(hidden.has(row.id)) continue;
      for(const path of row.paths) {
        const shape=row.polygon ? L.polygon : L.polyline;
        const style={lineJoin:"round",dashArray:row.polygon?null:"9 7",fillOpacity:0};
        shape(path,{...style,weight:7,color:"#18140c",opacity:.75*alpha,interactive:false}).addTo(ink);
        const mark=shape(path,{...style,weight:3.5,opacity:alpha,color:row.ink,fillOpacity:.25*alpha}).addTo(ink);
        const title=t(...row.title);
        mark.bindTooltip(title+" · "+t("схема","sketch"),{sticky:true});
        const source=BODRUM_REFS[row.source];
        mark.bindPopup('<b>'+title+'</b><br>'+t("Схематичная привязка, IV век до н. э.","Approximate position, 4th century BC")+
          '<br><a target="_blank" rel="noopener noreferrer" href="'+source[1]+'">'+source[0]+' ↗</a>');
        mark.on("popupopen",e=>BODRUM_PUBLICATIONS.annotate(e.popup.getElement(),state.lang==="ru"));
      }
    }
  }
  function render(redraw=true) {
    if(redraw) draw();
    const title=t("Археология","Archaeology");
    const start=label=>{
      panel.innerHTML='<button type="button" class="bd-start" aria-expanded="false">'+label+'</button>';
      panel.firstChild.onclick=()=>{
        if(active) {map.closePopup();folded=false;render();return;}
        const area=SITE_BY_ID[state.selectedId]?.area;
        open(projects.includes(area)?area:"hal");
      };
    };
    if(!active) {
      start(title);
      // A single native picker replaces the two floating entry points on phones.
      const choose=document.createElement("select");
      choose.className="bd-choose";
      choose.setAttribute("aria-label",title);
      choose.add(new Option(title,""));
      const sites=visibleSites();
      for(const key of ["south","hal","pedasa","myndos"]) {
        if(!relevant(key,sites).length) continue;
        const label=key==="south"?t("Термера · план экспедиции","Termera · survey map"):BODRUM_AREAS[key][state.lang];
        choose.add(new Option(label,key));
      }
      choose.onchange=()=>{
        if(choose.value==="south") openWest();
        else if(choose.value) open(choose.value);
      };
      if(choose.options.length>1) panel.append(choose);
      if(relevant("south",visibleSites()).length) {
        const west=document.createElement("button");
        west.type="button";
        west.className="bd-discover";
        west.textContent=t("Термера · план экспедиции","Termera · survey map");
        west.onclick=openWest;
        panel.append(west);
      }
      return;
    }
    if(folded) return start((active==="hal"?t("Схема","Sketch"):title)+" · "+BODRUM_AREAS[active][state.lang]);
    const options=projects.map(key=>'<option value="'+key+'">'+BODRUM_AREAS[key][state.lang]+'</option>').join("");
    panel.innerHTML=`<div class="bd-panel"><header><strong>${title}</strong>
      <button type="button" class="bd-fold" aria-label="${t("Свернуть план","Collapse plan")}">−</button>
      <button type="button" class="bd-exit" aria-label="${t("Выйти из режима","Exit archaeology")}">×</button></header>
      <div class="bd-row"><select aria-label="${t("Район исследования","Study area")}">${options}</select>
      <button type="button" class="bd-centre">${t("К плану","Locate")}</button></div>
      <div class="bd-options"></div></div>`;
    const el=q=>panel.querySelector(q);
    el("select").value=active;
    el("select").onchange=e=>open(e.target.value);
    el(".bd-centre").onclick=()=>{map.closePopup();centre();};
    el(".bd-exit").onclick=()=>{exit();panel.firstChild.focus();};
    el(".bd-fold").onclick=()=>{folded=true;render();panel.firstChild.focus();};
    const box=el(".bd-options"), sites=relevant(active,visibleSites());
    function add(tag,txt) {
      const node=document.createElement(tag);
      node.textContent=txt;
      box.append(node);
      return node;
    }
    function source(txt,url) {
      const a=add("a",txt+" ↗");
      a.href=url;a.className="bd-source";a.target="_blank";a.rel="noopener noreferrer";
    }
    function action(txt,fn) {
      const b=add("button",txt);b.type="button";b.className="bd-action";b.onclick=e=>{e.stopPropagation();fn();};
    }
    const phase=state.eras.size===1?[...state.eras][0]:null;
    if(active==="hal") {
      const era=add("select","");
      era.setAttribute("aria-label",t("Эпоха на карте","Map period"));
      const all=state.eras.size===ATLAS.periods.length;
      if(!all && !phases[phase]) era.add(new Option(t("Выбранные эпохи","Custom periods"),"custom",true,true));
      if(previous) era.add(new Option(t("Вернуть мои фильтры","Restore my filters"),"restore"));
      era.add(new Option(t("Все эпохи","All periods"),"all",all,all));
      for(const p of ATLAS.periods.filter(p=>phases[p.id])) {
        era.add(new Option(p.name[state.lang],p.id,p.id===phase,p.id===phase));
      }
      era.onchange=()=>{
        const value=era.value;
        if(value==="custom") return;
        if(value==="restore") restoreEras();
        else {
          if(!previous) previous=[...state.eras];
          setEras(value==="all"?ATLAS.periods.map(p=>p.id):[value]);
        }
        if(map.getZoom()<14) centre();
      };
    }
    if(!sites.length) {
      add("p",t("Фильтры скрыли все точки этого района.","All sites in this area are filtered out."));
      return;
    }
    if(active==="hal") {
      const rows=traces();
      if(phases[phase]) add("p",t(...phases[phase]));
      else if(!rows.length) add("p",t("Для линий включите классическую эпоху и покажите ворота или Мавзолей.","Show the Classical period and the gate or Mausoleum to see the overlay."));
      for(const row of rows) {
        const label=add("label","");
        const box=document.createElement("input"), key=document.createElement("i");
        box.type="checkbox";box.checked=!hidden.has(row.id);
        box.onchange=()=>{if(box.checked) hidden.delete(row.id);else hidden.add(row.id);draw();};
        key.style.setProperty("--ink",row.ink);
        if(row.polygon) key.className="bd-polygon";
        label.append(box,key,t(...row.title));
      }
      if(rows.length) {
        const label=add("label",t("Видимость","Opacity"));
        const range=document.createElement("input");
        range.type="range";range.min=0;range.max=100;range.step=5;range.value=opacity;
        range.oninput=()=>{opacity=Number(range.value);draw();};
        label.append(range);
      }
      if(rows.length) add("p",t("Схема IV века до н. э. Смещение может достигать десятков метров. Для навигации непригодна.","4th century BC sketch. Positions may differ by tens of metres. Unsuitable for navigation."));
      source(t("Координатная сетка · рис. 1","Coordinate grid · fig. 1"),BODRUM_REFS.halReport[1]);
      if(rows.length) source(t("План укреплений · SDU","Fortifications · SDU"),BODRUM_REFS.halWall[1]);
      else source(t("Памятники по эпохам · SDU","Sites by period · SDU"),BODRUM_REFS.halPlan[1]);
    } else if(active==="south") {
      el(".bd-panel").classList.add("bd-west-panel");
      add("strong",t("Термера · план экспедиции","Termera · survey map")).className="bd-west-title";
      add("p",t("Пунктиром показаны примерные участки по планам 2011 и 2012 годов. Возможна ошибка в десятки метров и больше.","Dashed circles mark approximate areas from the 2011 and 2012 surveys. Allow for errors of tens of metres or more."));
      for(const [keys,hash,label] of [
        [TERMERA_HILL,westHash,t("Акрополь","Acropolis")],
        [valleyKeys,valleyHash,t("Долина к Аспату","Aspat valley")],
        [TERMERA_BURIALS,burialHash,t("Секторы некрополя","Burial areas")]
      ]) {
        const count=sites.filter(s=>keys.includes(s.id)).length;
        if(count) action(label+" · "+count,()=>{
          map.closePopup();
          history.replaceState(null,"",hash);
          centre(null,keys);
        });
      }
      if(sites.some(s=>s.id==="termera-watch")) action(t("Две башни · схема","Two towers · sketch"),()=>{
        history.replaceState(null,"",towersHash);
        open("south");
      });
      for(const [key,label] of [["termeraTowers",t("План 2012 · рис. 1","2012 plan · fig. 1")],
                               ["termeraPlan",t("План 2011 · с. 264","2011 plan · p. 264")]]) {
        source(label,BODRUM_REFS[key][1]);
      }
      add("p",t("Ещё шесть описаний по секторам. Точные места в отчётах не указаны.","Six more field notes by sector. Exact locations are unpublished."));
      for(const [id,ru,en,dr,de,ref,url] of BODRUM_GUIDE.west) {
        if(id==="west-bend" || id==="valley-platforms")
          add("h3",id==="west-bend"?t("Западный склон","West slope"):t("Долина к северо-западу","Northwest valley"));
        const item=add("details",""), heading=document.createElement("summary");
        item.name="termera-find";
        heading.textContent=t(ru,en);
        const a=document.createElement("a");
        a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=ref+" ↗";
        item.append(heading,t(dr,de)," ",a);
      }
      action(t("Сравнить размеры","Compare dimensions"),()=>BODRUM_GUIDE.openPlan(state.lang==="ru",2));
      action(t("План гробницы A","Tomb A plan"),()=>BODRUM_GUIDE.openPlan(state.lang==="ru",1));
      source(t("Фото стен, ворот и гробниц","Walls, gate and tombs · photos"),BODRUM_GUIDE.gallery);
    } else {
      add("p",t("Каталожные точки на спутнике. Детали плана показаны отдельно, без привязки к GPS.","Gazetteer markers on imagery. Plan details are shown separately without GPS registration."));
      if(active==="myndos") action(t("Раскопки на острове Асар","Asar Island excavations"),()=>BODRUM_GUIDE.openAsar(state.lang==="ru"));
      if(active==="pedasa") {
        action(t("Сравнить T79 и T46","Compare T79 and T46"),comparePedasa);
        source(t("Акрополь · рис. 16","Acropolis · fig. 16"),BODRUM_REFS.pedasa[1]);
        source(t("План T1 и фото T79","T1 plan and T79 photo"),BODRUM_REFS.pedasaWest[1]);
      }
    }
    BODRUM_PUBLICATIONS.annotate(box,state.lang==="ru");
    const quick=add("select","");
    quick.setAttribute("aria-label",t("Объект на плане","Site on plan"));
    quick.add(new Option(t("К объекту","Go to site")+" · "+sites.length,""));
    for(const s of sites) quick.add(new Option(s.name[state.lang],s.id));
    if(active==="south") box.querySelector(".bd-west-title").after(quick);
    quick.onchange=()=>{
      const id=quick.value;
      if(!id) return;
      if(active==="south" && planLink()) history.replaceState(null,"",id==="termera-watch"?towersHash:
        TERMERA_HILL.includes(id)?westHash:TERMERA_BURIALS.includes(id)?burialHash:valleyHash);
      folded=true;render();
      map.setView(SITE_BY_ID[id].coords,17,{animate:false});
      select(id,{pan:false});
    };
  }
  function comparePedasa() {
    const dialog=document.createElement("dialog");
    dialog.className="bd-plans";
    dialog.setAttribute("aria-labelledby","bd-comparison");
    dialog.innerHTML=`<header><div><small>PEDASA · 2018</small>
      <h2 id="bd-comparison">${t("Курган и жилая комната","A tumulus and a dwelling")}</h2></div>
      <button type="button" aria-label="${t("Закрыть","Close")}">×</button></header>
      <section><p>${t("Один масштаб. Слева диаметр каменной ограды T79, справа внутренние размеры комнаты T46.","Same scale. The T79 ring diameter is on the left, T46 room dimensions on the right.")}</p>
      <svg viewBox="0 0 360 205" role="img" aria-label="${t("Сопоставление размеров","Dimensions compared")}">
        <circle cx="100" cy="94" r="77" fill="#ead1a2" stroke="#926d31" stroke-width="3"/>
        <rect x="224" y="60.45" width="91.74" height="67.1" fill="#c2ddd5" stroke="#27625c" stroke-width="2"/>
        <g fill="#382e21" text-anchor="middle" font-size="12" font-weight="600">
          <text x="100" y="87">T79</text><text x="100" y="107">Ø 7 ${t("м","m")}</text>
          <text x="270" y="89">T46</text><text x="270" y="107">${t("4,17 × 3,05 м","4.17 × 3.05 m")}</text>
          <path d="M248 167v6h44v-6" fill="none" stroke="#382e21" stroke-width="2"/><text x="270" y="190">2 ${t("м","m")}</text>
        </g>
      </svg>
      <p>${t("Фигуры передают только размеры. Ориентация и расстояние между памятниками условны.","Shapes compare sizes only. Orientation and spacing are arbitrary.")}</p>
      <article><strong>T79 · ${t("Два погребения","Two burials")}</strong>${SITE_BY_ID["pedasa-t79"].highlight[state.lang]}</article>
      <article><strong>T46 · ${t("Три застёжки","Three brooches")}</strong>${SITE_BY_ID["pedasa-t46"].desc[state.lang]}</article>
      <footer><a href="${BODRUM_REFS.pedasa2018[1]}" target="_blank" rel="noopener noreferrer">Ş. Gümüş · KST 41/1 · 39–41 ↗</a></footer></section>`;
    dialog.querySelector("button").onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    BODRUM_PUBLICATIONS.annotate(dialog,state.lang==="ru");
    document.body.append(dialog);dialog.showModal();
  }
  new MutationObserver(render).observe(document.getElementById("site-list"),{childList:true});
  map.on("popupopen",()=>{if(active&&!folded){folded=true;render(false);}});
  render();
  if(planLink()) open("south");
  window.addEventListener("hashchange",()=>{
    if(planLink()) open("south");
    else if(active==="south") exit();
  });
  return {open,exit,get area(){return active;}};
})();
