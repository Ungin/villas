// The same URL codec serves the two maps. A viewport hint never restricts the catalogue.
const ILBrowse=(()=>{
  const shapes=["circle","square","diamond"];
  const orders=["editor","alpha","era","visit"];
  const knownZone=k=>Object.hasOwn(IL.zones,k)?k:"";
  function read(url,arch,data){
    const p=url.searchParams, bits=url.hash.slice(1).split("&");
    const h=IL.hash("#"+bits[0]), frag=new URLSearchParams(bits.join("&"));
    const candidate=arch?h.replace(/^site=/,""):h;
    const id=data.some(s=>s.id===candidate)?candidate:null;
    const focus=knownZone(h)||knownZone(p.get("focus"));
    const common={q:frag.get("q")||"",westBank:p.get("wb")!=="0",unescoOnly:p.get("unesco")==="1",
      areaHash:focus?"#"+focus:"",selectedId:null};
    if(!arch){
      const allowed=p.has("shapes")?p.get("shapes").split(","):shapes;
      const min=Number(p.get("min"));
      return {id,values:{...common,minView:Number.isInteger(min)&&min>0&&min<=5?min:0,
        shapes:Object.fromEntries(shapes.map(k=>[k,allowed.includes(k)]))}};
    }
    const area=p.has("area")?knownZone(p.get("area")):
      IL.collectionKey(focus)||IL.collectionKey(IL.byId.get(id)?.section);
    const {guide}=ILGuide.read(p);
    if(h==="visit")guide.access="visit";
    if(orders.includes(p.get("order")))guide.order=p.get("order");
    const raw=h.startsWith("period=")?h.slice(7):p.get("era");
    const eras=PERIODS.map(e=>e.id), wanted=raw?.split(",").filter(k=>eras.includes(k));
    return {id,values:{...common,area,areaHash:common.areaHash||(area?"#"+area:""),guide,
      eras:new Set(raw==="none"?[]:wanted?.length?wanted:eras)}};
  }

  function urlFor(location,state,arch,id=state.selectedId){
    const url=new URL(location);
    const p=url.searchParams;
    for(const k of ["wb","unesco","area","focus","order","era","access","level","type","shapes","min","q"])p.delete(k);
    p.set("lang",state.lang);
    if(!state.westBank)p.set("wb","0");
    if(state.unescoOnly)p.set("unesco","1");
    const focus=state.areaHash?.slice(1)||"";
    let h=id?(arch?"site=":"")+id:focus;
    if(id && focus && focus!==state.area)p.set("focus",focus);
    if(arch){
      // A bare city record opens its collection. Preserve an explicit country-wide search.
      if(state.area)p.set("area",state.area);
      else if(IL.collectionKey(IL.byId.get(id)?.section)||IL.collectionKey(focus))p.set("area","all");
      const {guide,eras}=state;
      for(const key of ["access","type","level","order"]){
        if(!guide[key] || key==="order" && guide.order==="editor")continue;
        if(key==="access" && guide.access==="visit" && !h && !guide.type && !guide.level && eras.size===PERIODS.length)h="visit";
        else p.set(key,guide[key]);
      }
      if(eras.size!==PERIODS.length){
        const selected=PERIODS.filter(e=>eras.has(e.id)).map(e=>e.id);
        if(!h && selected.length===1)h="period="+selected[0];
        else p.set("era",selected.join(",")||"none");
      }
    }else{
      if(state.minView)p.set("min",state.minView);
      const on=shapes.filter(k=>state.shapes[k]);
      if(on.length!==shapes.length)p.set("shapes",on.join(","));
    }
    // Search text stays in the fragment. Do not send it to the page server.
    url.hash=[h,state.q?new URLSearchParams({q:state.q}).toString():""].filter(Boolean).join("&");
    return url;
  }

  // Cache only the latest text result, independent of the other filters.
  function search(data,extra){
    let previous,rows;
    return query=>{
      const q=query.trim().toLowerCase();
      if(q!==previous){
        rows=q?data.filter(s=>IL.matches(s,q,extra?.(s))):data;
        previous=q;
      }
      return rows;
    };
  }
  function results(rows,s,except){
    return rows.filter(item=>{
      if(s.area && except!=="area" && !IL.inZone(item,s.area))return false;
      if(except!=="eras" && !item.periods.some(p=>s.eras.has(p)))return false;
      if(!s.westBank && item.region==="west_bank" || s.unescoOnly && !item.unesco)return false;
      return ILGuide.accepts(item,s.guide,except);
    });
  }
  // Retain unchanged nodes, their focus and scroll position. Keep at most one copy per ID.
  function list(){
    const cache=new Map();
    return (rows,version,selected,markup,select,empty)=>{
      const host=document.getElementById("site-list");
      if(!rows.length){empty(host);return}
      const wanted=new Set(rows.map(row=>row.id));
      for(const old of Array.from(host.children))if(!wanted.has(old.dataset.id))old.remove();
      let at=host.firstElementChild;
      const fresh=document.createDocumentFragment();
      for(const row of rows){
        let card=cache.get(row.id);
        if(!card){
          card=document.createElement("button");card.type="button";card.className="site-card";
          card.dataset.id=row.id;card.onclick=()=>select(row.id);
          cache.set(row.id,card);
        }
        if(card.dataset.render!==version){
          card.innerHTML=markup(row);
          card.dataset.render=version;
        }
        const chosen=row.id===selected;
        card.classList.toggle("selected",chosen);
        if(card.getAttribute("aria-pressed")!==String(chosen))card.setAttribute("aria-pressed",String(chosen));
        if(at===card)at=at.nextElementSibling;
        else if(at)host.insertBefore(card,at);
        else fresh.append(card);
      }
      if(fresh.childElementCount)host.append(fresh);
    };
  }

  function historyFor({arch,data,state,map,atlas,refresh,select,visible}){
    const get=id=>document.getElementById(id);
    let restoring=true, switching=false, previousFocus;
    function snapshot(){
      const center=map?.getCenter();
      return {atlas:true,center:center?[center.lat,center.lng]:null,zoom:map?.getZoom(),
        top:get("site-list").scrollTop,side:get("sidebar").scrollTop,drawer:get("sidebar").classList.contains("open"),
        options:!get("options").hidden,focus:previousFocus,research:atlas.isResearch(),
        reading:document.querySelector(".il-scroll:not([hidden])")?.scrollTop||0,
        expanded:get("map").classList.contains("il-expanded")};
    }
    function write(method,id){
      const url=urlFor(location.href,state,arch,id), record=snapshot();
      try{history[method](record,"",url)}
      catch(error){
        if(error.name!=="SecurityError")throw error;
        // Some local-file origins reject URL updates. Keep the reader usable.
        if(location.protocol==="file:")history[method]({...record,url:url.href},"");
      }
    }
    function save(){
      if(restoring||switching)return;
      write("replaceState",state.selectedId);
    }
    function before(id){
      if(restoring||switching||id===state.selectedId)return;
      if(!state.selectedId)previousFocus=id;
      save();switching=true;
    }
    function opened(id){
      if(!restoring){
        previousFocus=id;
        write("pushState",id);
      }
      switching=false;
    }
    function closed(){
      if(restoring||switching)return;
      save();
      const target=document.querySelector(".site-card.selected")||get("site-list").querySelector('[data-id="'+previousFocus+'"]');
      if(get("sidebar").inert || !target)get("sidebar-toggle").focus({preventScroll:true});
      else target.focus({preventScroll:true});
    }
    function restore(){
      restoring=true;switching=false;
      atlas.cancel();
      const saved=history.state?.atlas?history.state:null;
      const {id,values}=read(new URL(saved?.url||location.href),arch,data);
      atlas.close();
      Object.assign(state,values,{lang:VRNav.getLang()});
      previousFocus=saved?.focus||id;
      atlas.setResearch(!!saved?.research);
      atlas.drawer(!!saved?.drawer,!!saved?.options);
      refresh();
      if(saved?.center && map)map.setView(saved.center,saved.zoom,{animate:false});
      else if(!id && state.areaHash)atlas.focus(state.areaHash.slice(1));
      else if(!id)atlas.frame(visible().map(s=>s.coords));
      if(id && visible().some(row=>row.id===id)){
        select(id,{pan:!saved?.center});
        if(saved?.expanded)atlas.expand(true);
        const pane=document.querySelector(".il-scroll:not([hidden])");
        if(pane)pane.scrollTop=saved?.reading||0;
      }
      if(saved){
        get("site-list").scrollTop=saved.top;
        get("sidebar").scrollTop=saved.side;
        if(!id && previousFocus && !get("sidebar").inert)
          get("site-list").querySelector('[data-id="'+previousFocus+'"]')?.focus({preventScroll:true});
      }
      restoring=false;save();
    }
    function start(){
      window.addEventListener("popstate",restore);
      window.addEventListener("pagehide",save);
      restore();
      document.body.classList.add("atlas-ready");
      get("load-status").remove();
      if(state.selectedId)get("map").querySelector(".popup-title")?.focus({preventScroll:true});
    }
    return {before,opened,closed,save,start,
      resultsUrl:()=>urlFor(location.href,state,arch,null).href};
  }
  function empty(host,message,state,outside,leave){
    const box=document.createElement("div");
    box.className="list-empty";
    const ru=state.lang==="ru";
    const area=state.area && IL.zones[state.area][state.lang];
    box.textContent=area?area+(ru?" · Нет совпадений":" · No results"):message;
    if(area&&outside){
      const b=document.createElement("button");
      b.type="button";b.className="il-other";
      b.textContent=(ru?"Искать по Израилю":"Search all Israel")+" · "+outside;
      b.onclick=leave;box.append(b);
    }
    host.replaceChildren(box);
  }

  function summary({state,route,atlas,arch,apply}){
    const get=id=>document.getElementById(id);
    const ru=state.lang==="ru", tr=(a,b)=>ru?a:b, chips=get("active-filters");
    const area=get("area-tools");
    area.hidden=!state.area;
    if(state.area){
      area.querySelector("strong").textContent=IL.zones[state.area][state.lang];
      get("all-israel").onclick=atlas.showAll;
    }
    const controls=[];
    function add(label,clear){
      const b=document.createElement("button");
      b.type="button";b.textContent=label+" ×";
      b.setAttribute("aria-label",tr("Убрать фильтр ","Remove filter ")+label);
      b.onclick=()=>{
        atlas.close();clear();apply();
        (chips.querySelector("button")||get("refine")).focus({preventScroll:true});
      };
      controls.push(b);
    }
    if(arch){
      for(const key of ["access","type","level"]){
        if(state.guide[key])add(ILGuide.name(key,state.guide[key],state.lang),()=>{state.guide[key]=""});
      }
      if(state.eras.size!==PERIODS.length){
        const label=state.eras.size===1?PERIOD_BY_ID[[...state.eras][0]].name[state.lang]:
          tr("Эпохи","Eras")+" · "+state.eras.size;
        add(label,()=>{state.eras=new Set(PERIODS.map(p=>p.id))});
      }
    }else{
      if(state.minView)add("≥ "+state.minView+" / 5",()=>{state.minView=0});
      if(shapes.some(k=>!state.shapes[k]))add(tr("Тип","Type")+" · "+shapes.filter(k=>state.shapes[k]).length,
        ()=>{for(const k of shapes)state.shapes[k]=true});
    }
    if(state.unescoOnly)add(tr("ЮНЕСКО","UNESCO"),()=>{state.unescoOnly=false});
    if(!state.westBank)add(tr("Без Западного берега","Excl. West Bank"),()=>{state.westBank=true});
    chips.hidden=!controls.length;
    chips.replaceChildren(...controls);
    const status=get("copy-status");
    status.replaceChildren();
    get("copy-results").onclick=async()=>{
      const url=route.resultsUrl();
      try{
        await navigator.clipboard.writeText(url);
        status.textContent=tr("Ссылка скопирована","Link copied");
        setTimeout(()=>{status.textContent=""},2400);
      }catch{
        const field=document.createElement("input");
        field.readOnly=true;field.value=url;
        field.setAttribute("aria-label",tr("Ссылка на подборку","Results link"));
        status.replaceChildren(field);field.focus();field.select();
      }
    };
  }
  return {read,urlFor,search,results,list,historyFor,summary,empty};
})();
