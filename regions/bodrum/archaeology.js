"use strict";
const BODRUM_PLANS = typeof bodrumPlans==="function" && typeof StrataSubjects!=="undefined" &&
  typeof StrataOverlay!=="undefined" ? bodrumPlans(ATLAS,BODRUM_REFS,StrataSubjects,StrataOverlay) : null;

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
  let active="", bookmark=null, folded=false, currentHash="";
  const words = {
    ru:{offline:"Схема не загрузилась. Карта доступна.",opacity:"Видимость",map:"Без схемы",both:"Со схемой",compare:"Сравнение с подложкой",how:"Как привязали план",
      grid:"План 2023 года совмещён по координатной сетке. Расхождения с пятью ориентирами каталога составляют {range} м. На местности ошибка может быть больше.",
      anchor:"На плане 2011 года есть масштаб и одна опорная точка. Круги показывают примерное положение участков. Границы некрополя по плану 2012 года неизвестны.",
      original:"План с координатной сеткой · рис. 1"},
    en:{offline:"Plan unavailable. You can still use the map.",opacity:"Opacity",map:"Map only",both:"With plan",compare:"Compare with base map",how:"How the plan was aligned",
      grid:"The 2023 plan uses its printed grid. Five catalogue locations differ from the plan by {range} m. Actual errors may be larger.",
      anchor:"The 2011 plan has a scale and one anchor. Circles show approximate areas. The 2012 plan does not establish cemetery boundaries.",
      original:"Plan with coordinate grid · fig. 1"},
    tr:{offline:"Plan yüklenemedi. Haritayı kullanabilirsiniz.",opacity:"Opaklık",map:"Sadece harita",both:"Planla birlikte",compare:"Altlıkla karşılaştır",how:"Plan nasıl konumlandırıldı?",
      grid:"2023 planı koordinat ağına göre yerleştirildi. Katalogdaki beş noktayla fark {range} m arasında. Gerçek hata daha büyük olabilir.",
      anchor:"2011 planında ölçek ve tek bir referans noktası var. Daireler yaklaşık alanları gösterir. 2012 planından nekropolün sınırları belirlenemiyor.",
      original:"Koordinat ağlı plan · şek. 1"}
  };
  const labels=()=>words[state.lang];
  if(!BODRUM_PLANS) {
    const notice=()=>{panel.textContent=labels().offline;};
    panel.className+=" bd-unavailable";
    panel.setAttribute("role","status");
    notice();
    window.addEventListener("vr:langchange",notice);
    return {area:"",open:notice,exit:()=>{}};
  }
  const drawing=StrataOverlay.layer(L,ink,(mark,row)=>{
    const title=row.title[state.lang];
    const tip=document.createElement("span");
    tip.textContent=title+" · "+t("схема","sketch");
    mark.bindTooltip(tip,{sticky:true});
    const note=document.createElement("div"), heading=document.createElement("b");
    heading.textContent=title;
    note.append(heading,document.createElement("br"),
      t("Схематичная привязка, IV век до н. э.","Approximate position, 4th century BC"));
    for(const [doc,label] of [[row.plan.document,labels().original],[row.source,row.source.label]]) {
      const a=document.createElement("a");
      a.target="_blank";a.rel="noopener noreferrer";a.href=doc.url;a.textContent=label+" ↗";
      note.append(document.createElement("br"),a);
    }
    mark.bindPopup(note,{autoPan:false});
    mark.on("popupopen",e=>BODRUM_PUBLICATIONS.annotate(e.popup.getElement(),state.lang==="ru"));
  });
  const preferences={hal:{enabled:true,opacity:85},south:{enabled:true,opacity:100}};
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
  function centre(id,subset) {
    const matches=relevant(active,visibleSites()).filter(s=>!subset || subset.includes(s.id));
    if(!matches.length) return;
    const points=matches.map(s=>s.coords);
    if(active==="hal") {
      for(const row of traces()) if(!hidden.has(row.id)) points.push(...row.paths.flat());
    }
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
  const halHash="#hal-plan";
  const westHash="#termera-west", valleyHash="#termera-valley";
  const burialHash="#termera-necropolis", towersHash="#termera-towers";
  const valleyKeys=TERMERA_PLAN.filter(key=>!TERMERA_HILL.includes(key) && !TERMERA_BURIALS.includes(key));
  const planLink=()=>[westHash,valleyHash,burialHash,towersHash].includes(location.hash);
  function openWest() {
    if(!relevant("south",visibleSites()).length) return;
    history.replaceState(null,"",westHash);
    open("south");
  }
  function clearPlanLink() {
    if(planLink() || location.hash===halHash) history.replaceState(null,"",location.pathname+location.search);
  }
  function open(area="hal",id) {
    if(!projects.includes(area)) return;
    if(!active) {
      bookmark={base:basemaps.current,centre:map.getCenter(),zoom:map.getZoom()};
      scale.addTo(map);
      scale.getContainer().classList.add("bd-scale");
      basemaps.select("sat");
    }
    selection.cancel();
    const incoming=location.hash;
    map.closePopup();
    if(area!==active) {
      restoreEras();
      drawing.clear();
      if(preferences[area]) {
        drawing.setOpacity(preferences[area].opacity);
        drawing.setEnabled(preferences[area].enabled);
      }
    }
    active=area;
    if(area==="hal") history.replaceState(null,"",halHash);
    else if(area==="south") {
      const hash=[westHash,valleyHash,burialHash,towersHash].includes(incoming)?incoming:westHash;
      history.replaceState(null,"",hash);
    } else clearPlanLink();
    currentHash=location.hash;
    folded=false;
    render();
    if(active!=="south" || id) return centre(id);
    const available=new Set(relevant(active,visibleSites()).map(s=>s.id));
    if(location.hash===towersHash && available.has("termera-watch")) {
      map.setView(SITE_BY_ID["termera-watch"].coords,17,{animate:false});
      // Re-rendering the panel removes the clicked control. Finish the click
      // before Leaflet opens the popup and the shared engine updates its hash.
      requestAnimationFrame(selection.defer(()=>{
        if(active!=="south" || location.hash!==towersHash) return;
        select("termera-watch",{pan:false,keepLink:true});
        if(state.selectedId==="termera-watch") history.replaceState(null,"",towersHash);
      }));
      return;
    }
    const subset=location.hash===valleyHash?valleyKeys:location.hash===burialHash?TERMERA_BURIALS:TERMERA_HILL;
    centre(null,subset.some(key=>available.has(key))?subset:null);
  }
  function exit(restore=true) {
    if(!active) return;
    map.closePopup();
    active="";
    currentHash="";
    clearPlanLink();
    restoreEras();
    drawing.clear();
    scale.remove();
    basemaps.select(bookmark.base);
    if(restore) map.setView(bookmark.centre,bookmark.zoom,{animate:false});
    render();
  }
  function traces(disabled=new Set()) {
    if(!preferences[active]) return [];
    const sites=new Set(relevant(active,visibleSites()).map(s=>s.id));
    return BODRUM_PLANS.select({sites,periods:state.eras,hidden:disabled});
  }
  function draw() {
    drawing.update(traces(hidden));
  }
  function comparison(add) {
    const copy=labels(), pref=preferences[active];
    const group=add("div","");
    group.className="bd-compare";
    group.setAttribute("role","group");
    group.setAttribute("aria-label",copy.compare);
    const range=document.createElement("input");
    const output=document.createElement("span");
    range.type="range";range.min=0;range.max=100;range.step=5;
    function refresh() {
      const visible=pref.enabled && pref.opacity>0;
      group.children[0].setAttribute("aria-pressed",String(!visible));
      group.children[1].setAttribute("aria-pressed",String(visible));
      range.value=pref.opacity;
      range.disabled=!pref.enabled;
      output.textContent=pref.opacity+"%";
      range.setAttribute("aria-valuetext",output.textContent);
    }
    for(const enabled of [false,true]) {
      const button=document.createElement("button");
      button.type="button";
      button.textContent=enabled?copy.both:copy.map;
      button.onclick=()=>{
        if(enabled && pref.opacity===0) {pref.opacity=85;drawing.setOpacity(pref.opacity);}
        pref.enabled=enabled;
        drawing.setEnabled(enabled);
        refresh();
      };
      group.append(button);
    }
    const label=add("label",copy.opacity);
    label.className="bd-opacity";
    range.oninput=()=>{pref.opacity=Number(range.value);drawing.setOpacity(pref.opacity);refresh();};
    output.setAttribute("aria-hidden","true");
    label.append(range,output);
    refresh();
  }
  function explanation(add) {
    const details=add("details","");
    details.className="bd-method";
    const summary=document.createElement("summary"), text=document.createElement("p");
    summary.textContent=labels().how;
    const offsets=BODRUM_PLANS.checks.map(c=>Math.round(c.metres));
    const range=Math.min(...offsets)+"–"+Math.max(...offsets);
    text.textContent=active==="hal"?labels().grid.replace("{range}",range):labels().anchor;
    details.append(summary,text);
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
      if(rows.length) comparison(add);
      for(const row of rows) {
        const label=add("label","");
        const box=document.createElement("input"), key=document.createElement("i");
        box.type="checkbox";box.checked=!hidden.has(row.id);
        box.onchange=()=>{if(box.checked) hidden.delete(row.id);else hidden.add(row.id);draw();};
        key.style.setProperty("--ink",row.ink);
        if(row.shape==="polygon") key.className="bd-polygon";
        label.append(box,key,row.title[state.lang]);
      }
      if(rows.length) explanation(add);
      if(rows.length) add("p",t("Схема IV века до н. э. Смещение может достигать десятков метров. Для навигации непригодна.","4th century BC sketch. Positions may differ by tens of metres. Unsuitable for navigation."));
      source(t("Координатная сетка · рис. 1","Coordinate grid · fig. 1"),BODRUM_REFS.halReport[1]);
      if(rows.length) source(t("План укреплений · SDU","Fortifications · SDU"),BODRUM_REFS.halWall[1]);
      else source(t("Памятники по эпохам · SDU","Sites by period · SDU"),BODRUM_REFS.halPlan[1]);
    } else if(active==="south") {
      el(".bd-panel").classList.add("bd-west-panel");
      add("strong",t("Термера · план экспедиции","Termera · survey map")).className="bd-west-title";
      if(traces().length) {comparison(add);explanation(add);}
      add("p",t("Пунктиром показаны примерные участки по планам 2011 и 2012 годов. Возможна ошибка в десятки метров и больше.","Dashed circles mark approximate areas from the 2011 and 2012 surveys. Allow for errors of tens of metres or more."));
      for(const [keys,hash,label] of [
        [TERMERA_HILL,westHash,t("Акрополь","Acropolis")],
        [valleyKeys,valleyHash,t("Долина к Аспату","Aspat valley")],
        [TERMERA_BURIALS,burialHash,t("Секторы некрополя","Burial areas")]
      ]) {
        const count=sites.filter(s=>keys.includes(s.id)).length;
        if(count) action(label+" · "+count,()=>{
          map.closePopup();
          currentHash=hash;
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
      if(active==="south" && planLink()) {
        currentHash=id==="termera-watch"?towersHash:
          TERMERA_HILL.includes(id)?westHash:TERMERA_BURIALS.includes(id)?burialHash:valleyHash;
        history.replaceState(null,"",currentHash);
      }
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
  map.on("popupclose",()=>queueMicrotask(()=>{
    if(active && currentHash && !location.hash && !state.selectedId)
      history.replaceState(null,"",currentHash);
  }));
  function followHash() {
    if(planLink()) open("south");
    else if(location.hash===halHash) open("hal");
    else if(state.selectedId && StrataMap.fragment(location.hash).site===state.selectedId) return;
    else if(active==="south" || active==="hal") exit();
  }
  followHash();
  window.addEventListener("hashchange",followHash);
  return {open,exit,get area(){return active;}};
})();
