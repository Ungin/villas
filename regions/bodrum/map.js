// Regional controls use the same visible records as the shared list and timeline.
(() => {
  const picker = document.getElementById("bodrum-sites");
  const groups = L.layerGroup().addTo(map);
  const ru = () => state.lang === "ru";
  const name = site => site.name[state.lang];
  const focus = (sites, zoom = 16) => {
    if (!sites.length) return;
    map.closePopup();
    map.fitBounds(L.latLngBounds(sites.map(s => s.coords)), {
      paddingTopLeft:[48,76], paddingBottomRight:[48,100], maxZoom:zoom, animate:false
    });
  };

  function refreshPicker() {
    picker.replaceChildren();
    const sites = visibleSites();
    for (const key of ["all", ...Object.keys(BODRUM_AREAS)]) {
      const matches = key === "all" ? sites : sites.filter(s => s.area === key);
      if (!matches.length) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = key === "all" ? (ru() ? "Всё" : "All") : BODRUM_AREAS[key][state.lang];
      const count = document.createElement("span");
      count.textContent = matches.length;
      button.appendChild(count);
      button.onclick = () => {
        if (BODRUM_ARCH.area) {
          if (["hal","pedasa","myndos","south"].includes(key)) return BODRUM_ARCH.open(key);
          BODRUM_ARCH.exit(false);
        }
        focus(matches);
      };
      picker.appendChild(button);
    }
  }

  // Keep the catalogue pins in place. Group labels open the next level even
  // when the viewport is too narrow for fitBounds to increase the zoom.
  let named=[];
  function expand({split,sites}) {
    map.closePopup();
    const bounds=L.latLngBounds(sites.map(s=>s.coords));
    const zoom=Math.min(split,map.getMaxZoom());
    const fits=map.getBoundsZoom(bounds,false,L.point(100,180))>=zoom;
    map.setView(fits?bounds.getCenter():sites[0].coords,zoom,{animate:false});
  }

  function regroup() {
    groups.clearLayers();
    const visible=visibleSites();
    const result=BODRUM_GROUPS.partition(visible,map.getZoom(),state.selectedId);
    const singles=new Set(result.singles);
    for(const s of visible) {
      const marker=markers[s.id], pin=marker.getElement(), label=marker.getTooltip()?.getElement();
      pin?.setAttribute("aria-label",name(s));
      pin?.classList.toggle("bd-folded",!singles.has(s));
      label?.classList.toggle("bd-folded",!singles.has(s));
    }
    named=result.groups.map((entry,i)=>{
      const {rule,sites}=entry, title=rule.name[state.lang];
      const accessible=title+" · "+sites.length+(ru()?" · Приблизить":" · Zoom in");
      const icon=L.divIcon({
        className:"bd-group"+(rule.split===14 || rule.ids[0]==="termera"?" bd-major":""),
        iconSize:[24,24],iconAnchor:[12,12],
        html:'<span class="bd-dot"></span><span class="bd-name">'+esc(title)+'<small>'+sites.length+'</small></span>'
      });
      const group=L.marker(sites[0].coords,{icon,title:accessible,alt:accessible,zIndexOffset:900-i}).addTo(groups);
      group.getElement().setAttribute("aria-label",accessible);
      group.on("click",()=>expand(entry));
      return group;
    });
    placeLabels();
  }

  // Leaflet normally puts every label on the right. Reserve space for the
  // named groups first and try both sides and vertical offsets near edges.
  function placeLabels() {
    const rect=map.getContainer().getBoundingClientRect();
    const labels=[],pins=[];
    for(const s of visibleSites()) {
      const pin=markers[s.id].getElement();
      const label=markers[s.id].getTooltip()?.getElement();
      if(!pin || pin.classList.contains("bd-folded")) continue;
      const anchor=pin.getBoundingClientRect();
      pins.push(anchor);
      if(label) {
        label.style.display="";
        label.style.translate="";
        labels.push({s,label,anchor});
      }
    }
    const items=named.map(g=>{
      const el=g.getElement();
      const pin=el.getBoundingClientRect();
      pins.push(pin);
      return {pin,tag:el.querySelector(".bd-name")};
    });
    const occupied=[...document.querySelectorAll("#map .leaflet-control,#bodrum-sites,#sidebar-toggle")]
      .map(el=>el.getBoundingClientRect()).filter(r=>r.width);
    const overlaps=(a,b)=>a.left<b.right+3 && b.left<a.right+3 && a.top<b.bottom+3 && b.top<a.bottom+3;
    const inside=r=>r.left>=rect.left+3 && r.right<=rect.right-3 && r.top>=rect.top+3 && r.bottom<=rect.bottom-3;
    for(const {pin,tag} of items) {
      const w=tag.offsetWidth,h=tag.offsetHeight;
      const x=pin.left+12,y=pin.top+12;
      const positions=[[13,-h/2],[-13-w,-h/2],[-w/2,-13-h],[-w/2,13],
        [8,-h-9],[-w-8,-h-9],[8,9],[-w-8,9]];
      let best,score=Infinity;
      for(const [dx,dy] of positions) {
        const r={left:x+dx,right:x+dx+w,top:y+dy,bottom:y+dy+h};
        const cost=(inside(r)?0:10)+occupied.filter(k=>overlaps(r,k)).length*4+
          pins.filter(k=>k!==pin && overlaps(r,k)).length;
        if(cost<score) {best={dx,dy,r};score=cost;}
        if(!cost) break;
      }
      tag.style.left=(12+best.dx)+"px";
      tag.style.top=(12+best.dy)+"px";
      occupied.push(best.r);
    }
    // Keep individual names clear of other pins. Use the free side of the
    // marker before hiding a lower-priority caption on a crowded screen.
    labels.sort((a,b)=>(b.s.id===state.selectedId)-(a.s.id===state.selectedId) ||
      b.s.significance-a.s.significance);
    for(const {s,label,anchor} of labels) {
      const {width:w,height:h}=label.getBoundingClientRect();
      const x=anchor.left+12,y=anchor.top+12;
      const offsets=[[0,0],[-w-24,0],[-12-w/2,-14-h/2],[-12-w/2,14+h/2]];
      let placed=false;
      for(const [dx,dy] of offsets) {
        const r={left:x+12+dx,right:x+12+dx+w,top:y-h/2+dy,bottom:y+h/2+dy};
        if(!inside(r) || occupied.some(box=>overlaps(r,box)) ||
           pins.some(pin=>pin!==anchor && overlaps(r,pin))) continue;
        label.style.translate=dx+"px "+dy+"px";
        occupied.push(r);
        placed=true;
        break;
      }
      if(!placed && s.id!==state.selectedId) label.style.display="none";
    }
  }

  // Update links when an era filter hides one of the related sites.
  function related(body,site) {
    const ids = new Set(visibleSites().map(s=>s.id));
    const row = body.querySelector(".bd-related") || document.createElement("div");
    row.className="bd-related";
    row.replaceChildren();
    for (const pair of BODRUM_CONNECTIONS) {
      if (!pair.includes(site.id)) continue;
      const id=pair.find(key=>key!==site.id);
      if (!ids.has(id)) continue;
      const target=SITE_BY_ID[id], button=document.createElement("button");
      button.type="button";
      button.textContent=name(target)+" →";
      button.onclick=()=>{
        map.setView(target.coords,target.type==="wreck"?19:16,{animate:false});
        select(id,{pan:false});
      };
      row.append(button);
    }
    if (row.childElementCount) (body.querySelector(".bd-section") || body).append(row);
    else row.remove();
  }

  // Leaflet's default popup pane moves with the map and sits below the controls.
  // On smaller screens use an untransformed pane anchored to the map viewport.
  const compact=matchMedia("(max-width: 880px)");
  const viewport=map.getContainer();
  const dock=map.createPane("bodrumCards",viewport);
  dock.classList.add("bd-card-pane");
  function configureCards() {
    for(const marker of Object.values(markers)) {
      const popup=marker.getPopup();
      popup.options.className="bd-site-card";
      popup.getElement()?.classList.add("bd-site-card");
      popup.options.autoPan=!compact.matches;
      popup.options.pane=compact.matches?"bodrumCards":"popupPane";
      if(popup.isOpen()) {
        popup.getPane().append(popup.getElement());
        popup.update();
        details();
      }
    }
    syncCard();
  }
  function syncCard() {
    const site=SITE_BY_ID[state.selectedId];
    viewport.classList.toggle("bd-reading",!!site);
    if(!compact.matches || !site) return;
    // Leave a tappable map above the card and bring a covered pin back into view.
    const height=viewport.clientHeight-dock.offsetHeight;
    const pin=map.latLngToContainerPoint(site.coords);
    const dx=pin.x<28 || pin.x>viewport.clientWidth-28 ? pin.x-viewport.clientWidth/2 : 0;
    const dy=pin.y<24 || pin.y>height-46 ? pin.y-(height-16)/2 : 0;
    if(dx || dy) map.panBy([dx,dy],{animate:false});
  }
  compact.addEventListener("change",configureCards);
  map.on("resize",syncCard);
  configureCards();

  function details() {
    const s = SITE_BY_ID[state.selectedId];
    if (!s) return;
    const body = markers[s.id].getPopup()?.getElement()?.querySelector(".popup-body");
    if (!body) return;
    related(body,s);
    if (body.querySelector(".bd-detail")) return;
    const note = document.createElement("div");
    note.className = "bd-detail";
    note.textContent = (ru() ? "Значимость " : "Significance ") + s.significance + "/5";
    if (s.significance === 5) note.hidden=true;
    body.querySelector(".popup-metrics").after(note);
    const access = body.querySelector(".popup-acc");
    if (s.access === "closed" || s.access === "submerged") {
      access.textContent = s.accessNote[state.lang];
    }
    const loc = body.querySelector(".popup-loc") || document.createElement("div");
    loc.className="popup-loc";
    // Area estimates are unsuitable for turn-by-turn navigation.
    if(TERMERA_SECTORS.some(row=>row.id===s.id)) {
      body.querySelectorAll(".popup-link.nav").forEach(link=>link.remove());
      access.textContent=s.accessNote[state.lang];
    }
    const level = s.precision || "catalogue";
    const labels = {
      area:["Район памятника","Site area"], catalogue:["Ориентир из каталога","Gazetteer reference"],
      paper:["Координаты из публикации","Published coordinates"], disputed:["Источники расходятся","Conflicting locations"]
    };
    const source = s.links.find(item=>item.label.startsWith("Vici")) || s.links[0];
    const a = document.createElement("a");
    a.href = source.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = source.label + " ↗";
    loc.replaceChildren(labels[level][ru()?0:1] + " · ", a);
    if (!loc.isConnected) body.querySelector(".popup-period").before(loc);
    BODRUM_GUIDE.append(body,s,ru());
    const close=body.closest(".leaflet-popup").querySelector(".leaflet-popup-close-button");
    close.setAttribute("aria-label",ru()?"Закрыть карточку":"Close site card");
    close.title=close.getAttribute("aria-label");
  }
  const refresh = () => {
    refreshPicker();
    regroup();
    details();
    for (const card of document.querySelectorAll("#site-list .site-card")) {
      card.tabIndex=0;
      card.setAttribute("role","button");
      card.onkeydown = event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        card.click();
      };
    }
  };
  new MutationObserver(refresh).observe(document.getElementById("site-list"), {childList:true});
  map.on("zoomend",regroup);
  map.on("moveend resize",placeLabels);
  document.fonts?.ready.then(placeLabels);
  map.on("popupopen popupclose",()=>queueMicrotask(()=>{details(); syncCard(); regroup();}));
  if (!location.hash) focus(visibleSites());
  refresh();
})();
