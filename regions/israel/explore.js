// The tour is an order for reading the existing catalogue. It is not a route.
const ILExplore = (() => {
  const stories = new Map([
    ["netanya-mosaic", ["Мозаика в саду Яд ле-Баним", "A mosaic in Yad LaBanim Garden","פסיפס בגן יד לבנים"]],
    ["kiryat-nordau", ["Откуда привезли мозаику", "Where the mosaic came from","מהיכן הגיע הפסיפס?"]],
    ["netanya-agam-3", ["Гончарная печь между грядами", "A kiln between sandstone ridges","כבשן כלי חרס בין רכסי כורכר"]],
    ["ramat-poleg-flint", ["Мастерская под дюнами Полега", "A workshop beneath the Poleg dunes","בית מלאכה מתחת לדיונות של פולג"]],
    ["netanya-iron-anchors", ["Верёвка на древнем якоре", "Rope on an ancient anchor","חבל על עוגן קדום"]],
    ["netanya-anchors", ["Пять каменных якорей на дне", "Five anchors on the seabed","חמישה עוגנים בקרקעית הים"]],
    ["umm-khalid-roman-villa", ["Четыре краски римской фрески", "Four colours of a Roman fresco","ארבעה צבעים בציור קיר רומי"]],
    ["umm-khalid-quarry", ["Где добывали камень для стройки", "Where builders quarried stone","היכן חצבו אבנים לבנייה?"]],
    ["umm-khalid-zvi-alon", ["Бирюзовые нити на стекле", "Turquoise threads on glass","חוטי טורקיז על זכוכית"]]
  ]);
  const ids=[...stories.keys()];
  const path = {
    share:'<path d="M8 11 16 6m-8 7 8 5"/><circle cx="5" cy="12" r="3"/><circle cx="18.5" cy="5" r="3"/><circle cx="18.5" cy="19" r="3"/>',
    next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    home:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/><circle cx="12" cy="12" r="4"/>'
  };
  const icon=key=>'<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">'+path[key]+'</svg>';
  // Decorative nautical emblem, independent of the photographs in the source records.
  const seal=`<svg class="shore-seal" aria-hidden="true" viewBox="0 0 110 110" fill="none">
    <circle cx="55" cy="55" r="51" stroke="#e9b76e" stroke-width="1"/>
    <circle cx="55" cy="55" r="46" stroke="#ecc988" stroke-width="5" stroke-dasharray="4 2.57"/>
    <circle cx="55" cy="55" r="41" stroke="#e9b76e"/>
    <path d="M20 67a37 37 0 0 1 70 0" stroke="#72aa9e" stroke-width="6" stroke-dasharray="2 3"/>
    <circle cx="71" cy="39" r="8" fill="#d88a5b"/>
    <g stroke="#8fbdb1" stroke-width="2" stroke-linecap="round">
      <path d="M22 68q6-5 12 0t12 0t12 0t12 0t12 0t6 0M27 75q6-5 12 0t12 0t12 0t12 0t8 0M35 82q5-5 10 0t10 0t10 0t10 0"/>
    </g>
    <g stroke="#ffdc99" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="55" cy="32" r="5"/><path d="M55 37v35M42 47h26M32 56q6 12 23 16 17-4 23-16m-45 8-1-8 8 1m30 0 8-1-1 8"/>
    </g></svg>`;

  function link(id,lang,arch){
    const url=new URL(arch?"sites.html":"villas.html",location.href);
    url.searchParams.set("lang",lang);
    const version=document.documentElement.dataset.release;
    if(version)url.searchParams.set("vr",version);
    url.hash=arch?"site="+id:id;
    return url.href;
  }

  function setup({map,data,state,arch,visible,select,reset,focus,closePopup}){
    const get=id=>document.getElementById(id);
    const feature=get("map-feature"),slot=get("feature-slot"),sidebar=get("sidebar");
    const mobile=matchMedia("(max-width:880px)");
    const tr=(ru,en,he)=>state.lang==="ru"?ru:state.lang==="he"?he:en;
    const search=get("search"),options=get("options"),refine=get("refine");
    const toggle=get("sidebar-toggle"),filtersButton=get("filter-toggle"),back=get("sidebar-close");
    let dismissed=false,timer,featureKey;

    function frame(points,maxZoom=16){
      if(!map||!points.length)return;
      const bottom=mobile.matches && !feature.hidden?Math.min(feature.offsetHeight+40,map.getSize().y*.36):30;
      const top=mobile.matches?78:54;
      map.fitBounds(L.latLngBounds(points).pad(.05),{paddingTopLeft:[34,top],paddingBottomRight:[34,bottom],maxZoom,animate:false});
    }
    function showAll(){
      dismissed=false;expand(false);
      clearTimeout(timer);
      closePopup();
      state.areaHash="";
      if(arch)state.area="";
      reset();
      sidebar.classList.remove("open");
      frame(data.map(s=>s.coords));
    }
    const home=document.createElement("button");home.className="il-home";
    home.type="button";
    home.innerHTML=icon("home");
    home.onclick=showAll;
    if(map){
      const control=L.control({position:"topleft"});
      control.onAdd=()=>{L.DomEvent.disableClickPropagation(home);return home};
      control.addTo(map);
    }

    function menu(){
      const opened=sidebar.classList.contains("open");
      toggle.setAttribute("aria-expanded",String(opened));
      filtersButton.setAttribute("aria-expanded",String(opened&&!options.hidden));
      sidebar.inert=!!map&&mobile.matches&&!opened;
    }
    function position(){
      (mobile.matches?get("app"):slot).append(feature);
      menu();
    }
    mobile.addEventListener("change",position);
    new MutationObserver(menu).observe(sidebar,{attributes:true,attributeFilter:["class"]});
    position();
    function expand(open){
      options.hidden=!open;
      refine.setAttribute("aria-expanded",String(open));
      menu();
    }
    refine.onclick=()=>expand(options.hidden);
    function openDrawer(filters){
      clearTimeout(timer);
      closePopup();
      sidebar.classList.add("open");
      expand(filters);
      sidebar.scrollTop=0;
      if(filters)refine.focus({preventScroll:true});
      else search.focus({preventScroll:true});
    }
    filtersButton.onclick=()=>openDrawer(true);
    toggle.onclick=()=>openDrawer(false);
    function close(){
      sidebar.classList.remove("open");
      if(mobile.matches)search.blur();
    }
    back.addEventListener("click",()=>search.blur());
    document.addEventListener("keydown",e=>{
      if(e.key!=="Escape")return;
      if(!options.hidden)expand(false);
      else if(sidebar.classList.contains("open")){close();toggle.focus()}
    });
    function find(submit){
      clearTimeout(timer);
      const results=visible();
      if(!results.length)return;
      if(results.length===1 && submit){select(results[0].id);return}
      if(submit)close();
      if(state.q.trim())frame(results.map(s=>s.coords),16);
    }
    search.addEventListener("input",()=>{
      clearTimeout(timer);
      if(search.value.trim())timer=setTimeout(()=>find(false),320);
    });
    search.addEventListener("keydown",e=>{
      if(e.key==="Enter" && !e.isComposing){e.preventDefault();find(true)}
    });
    // Filters change the pins in place. A delayed search must not move the map
    // after the user has chosen a filter or adjusted the view.
    const cancelFind=()=>clearTimeout(timer);
    map?.on("popupopen dragstart zoomstart",cancelFind);
    for(const el of [refine,options,get("active-filters"),...document.querySelectorAll("#suggest-topic,[data-visit]")])
      el.addEventListener("click",cancelFind,true);
    options.addEventListener("change",cancelFind);
    get("reset-atlas").onclick=()=>{
      clearTimeout(timer);reset();expand(false);
    };

    function render(vis){
      const set=new Set(vis.map(s=>s.id));
      const list=ids.filter(id=>set.has(id));
      const inCity=arch && (state.areaHash==="#netanya" || (vis.length>1 && list.length===vis.length));
      const filters=!state.westBank || state.unescoOnly ||
        (arch?ILGuide.active(state.guide)||state.eras.size!==PERIODS.length:state.minView>0||Object.values(state.shapes).includes(false));
      const active=!!state.q.trim()||filters||!!(arch && state.guide.order!=="editor");
      get("reset-atlas").hidden=!active;
      refine.classList.toggle("has-filters",filters);
      filtersButton.classList.toggle("has-filters",active);
      home.title=tr("Весь Израиль · сбросить фильтры","All Israel · reset filters","כל ישראל · איפוס מסננים");
      home.setAttribute("aria-label",home.title);
      back.setAttribute("aria-label",tr("К карте","Back to map","חזרה למפה"));
      sidebar.setAttribute("aria-label",tr("Каталог","Catalogue","קטלוג"));
      map?.getContainer().setAttribute("aria-label",tr("Карта Израиля","Map of Israel","מפת ישראל"));
      const collection=arch && IL.collectionKey(state.area);
      if(collection && !dismissed){
        feature.hidden=false;
        const key=collection+state.lang, city=IL.zones[collection][state.lang];
        if(key===featureKey)return;
        featureKey=key;
        feature.innerHTML=`<a class="atlas-feature" href="${collection}.html?lang=${state.lang}"><span>
          <strong>${tr("Коллекция "+city,city+" collection","אוסף "+city)}</strong>
          <span>${tr("Раскопки, планы и библиография","Excavations, plans and bibliography","חפירות, תוכניות וביבליוגרפיה")}</span>
          <b>${tr("Открыть","Explore","לצפייה")} →</b></span></a><button class="il-dismiss" aria-label="${tr("Скрыть подборку","Dismiss collection","הסתרת האוסף")}">${icon("close")}</button>`;
        feature.querySelector("button").onclick=()=>{dismissed=true;feature.hidden=true};
        return;
      }
      feature.hidden=!map || dismissed || (inCity?list.length<2:active||!!state.areaHash);
      if(feature.hidden)return;
      const key=[state.lang,inCity,list.join(",")].join("|");
      if(key===featureKey)return;
      featureKey=key;
      const caption=inCity && list.length<ids.length
        ? tr("Нетания · найдено ","Netanya · found ","נתניה · נמצאו ")+list.length
        : tr("Нетания","Netanya","נתניה")+" · "+ids.length+tr(" карточек"," entries"," רשומות");
      const headline=inCity?stories.get(list[0])[state.lang==="ru"?0:state.lang==="he"?2:1]:tr("От мозаики в саду до якорей в море","From a garden mosaic to anchors at sea","מפסיפס בגן ועד עוגנים בים");
      const href=inCity?link(list[0],state.lang,true):link("",state.lang,true).split("#")[0]+"#netanya";
      feature.innerHTML=`<a class="atlas-feature" href="${href}">${seal}<span>
        <strong>${caption}</strong><span>${headline}</span>
        <b>${inCity?tr("Открыть подборку","Explore the collection","לצפייה באוסף"):tr("Посмотреть на карте","Show on map","הצגה במפה")}${icon("next")}</b>
      </span></a><button class="il-dismiss" aria-label="${tr("Скрыть подборку","Dismiss collection","הסתרת האוסף")}">${icon("close")}</button>`;
      feature.querySelector("button").onclick=()=>{dismissed=true;feature.hidden=true};
      if(arch)feature.querySelector("a").onclick=e=>{
        if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        e.preventDefault();clearTimeout(timer);
        if(inCity)select(list[0]);else focus("netanya");
      };
    }

    function attach(el,site){
      const share=el.querySelector("[data-share]");
      if(!share)return;
      const status=el.querySelector(".il-feedback");
      share.onclick=async e=>{
        e.stopPropagation();
        const url=link(site.id,state.lang,arch),title=site.name[state.lang];
        if(mobile.matches && navigator.share){
          try{await navigator.share({title,url});return}
          catch(err){if(err.name==="AbortError")return}
        }
        try{
          await navigator.clipboard.writeText(url);
          status.textContent=tr("Ссылка скопирована","Link copied","הקישור הועתק");
          setTimeout(()=>{status.textContent=""},2300);
        }catch{
          const input=document.createElement("input");
          input.readOnly=true;input.value=url;
          input.setAttribute("aria-label",tr("Ссылка на место","Link to this site","קישור לאתר הזה"));
          status.replaceChildren(input);input.focus();input.select();
        }
      };
      if(!arch||!stories.has(site.id))return;
      const set=new Set(visible().map(s=>s.id));
      const loop=ids.filter(id=>set.has(id)),i=loop.indexOf(site.id);
      if(i<0||loop.length<2)return;
      const rail=el.querySelector(".il-story");
      rail.hidden=false;
      rail.innerHTML=`<button aria-label="${tr("Предыдущее место","Previous place","האתר הקודם")}">${icon("prev")}</button>
        <button class="il-story-map">${tr("Нетания","Netanya","נתניה")} · ${i+1} / ${loop.length}</button>
        <button aria-label="${tr("Следующее место","Next place","האתר הבא")}">${icon("next")}</button>`;
      rail.querySelectorAll("button").forEach((b,n)=>b.onclick=e=>{
        e.stopPropagation();
        if(n===1)focus("netanya");
        else select(loop[(i+loop.length+n-1)%loop.length]);
      });
    }
    function drawer(open,filters){
      clearTimeout(timer);
      sidebar.classList.toggle("open",open);
      expand(filters);
    }
    return {frame,render,attach,drawer,showAll,cancelFind};
  }
  return {setup,icon,ids,stories,link,groups:StrataMap.groups};
})();
