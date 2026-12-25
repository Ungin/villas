// Templates are shared across both collections. Keep access, chronology and scenic rating independent.
const ILCards = (() => {
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const link=(url,label,kind="",hint="")=>`<a class="il-link ${kind}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗${hint?'<small>'+esc(hint)+'</small>':""}</a>`;
  const jump=(id,name)=>`<a class="il-jump" data-il-id="${esc(id)}" href="sites.html#site=${esc(id)}">${esc(name)} →</a>`;
  const formatBytes=(bytes,lang)=>new Intl.NumberFormat(lang,{maximumFractionDigits:1}).format(bytes/1048576)+(lang==="ru"?" МБ":" MB");
  function reference([key,locator,page],lang,mention=false){
    const ru=lang==="ru", src=IL.sources[key];
    const role=ILRecords.roles[ILRecords.sourceRole.get(key)][ru?0:1];
    const hint=role+(mention?(ru?" · упоминание в тексте":" · contextual mention"):"");
    const figure=["birds","ngad","lupp","rish1"].includes(key) && !mention;
    const label=src.title[lang]+(locator?" · "+(key==="pool"?(ru?"с. ":"p. "):figure?(ru?"рис. ":"fig. "):"")+locator:"");
    if(src.access==="pdf"){
      const size=src.sizeBytes?formatBytes(src.sizeBytes,lang):(ru?"размер неизвестен":"size unknown");
      return link(src.url+"#page="+page,label,"il-pdf",hint+" · PDF · "+size);
    }
    return src.access==="restricted" ?
      link(src.url,label,"il-locked",hint+(ru?" · доступна выдержка, полный текст ограничен":" · excerpt available, full text restricted")) :
      link(src.url,label,"il-source",hint);
  }
  // A missing or blocked cross-origin HEAD must not stop navigation or trigger a PDF download.
  const sizeCache=new Map();
  function sizes(panel,lang){
    panel.querySelectorAll("a.il-pdf").forEach(el=>{
      const url=el.href.split("#")[0];
      if(!sizeCache.has(url))sizeCache.set(url,fetch(url,{method:"HEAD",credentials:"omit",referrerPolicy:"no-referrer"})
        .then(r=>r.ok && /application\/pdf/i.test(r.headers.get("Content-Type")||"")?Number(r.headers.get("Content-Length")):0)
        .catch(()=>0));
      sizeCache.get(url).then(n=>{
        if(n>0 && el.isConnected){
          const hint=el.querySelector("small");
          hint.textContent=hint.textContent.replace(/[^·]+$/," "+formatBytes(n,lang));
        }
      });
    });
  }
  const kinds={
    reported:["По источнику","Reported"],
    interpretation:["Интерпретация","Interpretation"],
    uncertain:["Открытый вопрос","Open question"]
  };
  function evidence(p,lang){
    if(!p?.evidence)return "";
    const ru=lang==="ru";
    const items=p.evidence.map(item=>{
      const citations=item.sources.map(key=>{
        const src=IL.sources[key];
        return `<a href="${esc(src.url)}" target="_blank" rel="noopener noreferrer">${esc(src.title[lang])} ↗</a>`;
      }).join("");
      return `<div><strong>${kinds[item.kind][ru?0:1]}</strong><p>${esc(item[lang])}</p>${citations}</div>`;
    }).join("");
    return `<details class="il-near il-evidence"><summary>${ru?"Что говорят источники":"What the sources say"}</summary>${items}</details>`;
  }
  function reading(p,lang){
    if(!p)return "";
    const others=IL.citedTogether(p);
    if(!others.size)return "";
    const items=[...others].map(([other,keys])=>{
      const titles=keys.map(key=>IL.sources[key].title[lang]);
      return `<li>${jump(other.id,other.name[lang])}<small>${esc(titles.join(" · "))}</small></li>`;
    }).join("");
    return `<details class="il-near il-bibliography-links"><summary>${lang==="ru"?"В тех же публикациях":"In the same publications"} · ${others.size}</summary><ul>${items}</ul></details>`;
  }
  // North up, one scale on both axes. Derive the sketch from the same positions
  // as Leaflet. Link to the excavation drawing for walls and excavation limits.
  function sketch(p,lang){
    const sectors=IL.sectors(p);
    if(sectors.length<2)return "";
    const ru=lang==="ru";
    const lat=sectors[0].coords[0],lon=sectors[0].coords[1];
    const xy=sectors.map(({coords:[y,x]})=>[(x-lon)*111320*Math.cos(lat*Math.PI/180),(lat-y)*110900]);
    const xs=xy.map(a=>a[0]),ys=xy.map(a=>a[1]);
    const xmin=Math.min(...xs),ymin=Math.min(...ys);
    const w=Math.max(...xs)-xmin,h=Math.max(...ys)-ymin;
    const scale=Math.min(262/w,630/h,18);
    const width=300,height=Math.round(h*scale)+82,bar=[50,20,10,5,2,1].find(n=>n*scale<=138);
    const dots=sectors.map((s,i)=>{
      const x=Math.round((width-w*scale)/2+(xy[i][0]-xmin)*scale),y=Math.round(25+(xy[i][1]-ymin)*scale);
      const tag=s.mark||s.sector.split(/[/–]/)[0],active=s.id===p.id;
      return `<a data-il-id="${esc(s.id)}" href="sites.html#site=${esc(s.id)}" aria-label="${esc(s.name[lang])}">
        <circle cx="${x}" cy="${y}" r="14" fill="${active?"#a94921":"#18574d"}" stroke="#fff" stroke-width="2"/>
        <text x="${x}" y="${y+5}" text-anchor="middle" fill="#fff">${esc(tag)}</text></a>`;
    }).join("");
    const list=sectors.map(s=>jump(s.id,s.mark?s.mark+" · "+s.sector+" · "+s.name[lang]:s.name[lang])).join("");
    return `<details class="il-near il-plan"><summary>${ru?"Схема раскопок":"Excavation sketch"} · ${sectors.length}</summary>
      <p>${ru?"Выберите участок. Метки показывают примерное положение раскопов.":"Select an area. Positions are approximate."}</p>
      <svg viewBox="0 0 300 ${height}" role="group" aria-label="${ru?"Участки с севера на юг":"Areas from north to south"}">
        ${dots}<path stroke="#444032" stroke-width="2" fill="none" d="M18 ${height-23}v6h${Math.round(bar*scale)}v-6"/>
        <text x="${28+Math.round(bar*scale)}" y="${height-14}">${bar} ${ru?"м":"m"}</text>
        <text x="276" y="${height-14}" text-anchor="end">↑ ${ru?"Север":"North"}</text>
      </svg>${list}</details>`;
  }
  function card(site,lang,arch,t,meta,research=false){
    const ru=lang==="ru", p=IL.byId.get(site.id), wh=IL.heritage(site), wb=site.region==="west_bank";
    const tr=(a,b)=>ru?a:b;
    const tentative=wh?.list==="tentativelists";
    const groupLabel=p?.tentative===1491?tr(" · ансамбль Арсуфа"," · Arsuf ensemble"):"";
    const whLabel=t.unescoBadge+(tentative?tr(" · предварительный список"," · Tentative List"):"")+(site.id==="caesarea-promontory-palace"?tr(" города"," (city)"):"")+groupLabel;
    const badges=[
      wh?`<span class="badge b-unesco">★ ${esc(whLabel)}</span>`:"",
      wb?`<span class="badge b-wb">${esc(t.westBankBadge)}</span>`:""
    ].join("");
    const warning=wb?`<div class="popup-warn"><strong>${esc(t.wbWarnTitle)}</strong><span>${esc(t.wbWarnText)}</span></div>`:"";
    const photo=p?.photo;
    const caption=photo?.label?.[lang];
    const figures=(p?.figures||[]).map(fig=>link(fig.url,fig[lang],"il-figure",
      tr("Рис. ","Fig. ")+fig.n+tr(" · IAA · изображение на внешнем сайте"," · IAA · external image")));
    const media=figures[0] || (p?.media?reference([p.media],lang):"");
    const image=site.imageFile?`<div class="popup-img"><img loading="lazy" alt="${esc(caption||site.name[lang])}" src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(site.imageFile)}?width=640" onerror="this.parentElement.hidden=true"></div>`:"";
    const credit=site.imageFile?`<div class="il-credit">${caption?'<span class="il-caption">'+esc(caption)+'</span>':""}<a target="_blank" rel="noopener" href="${esc(photo?.url || "https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(site.imageFile))}">${tr("Фото","Photo")} · ${esc(photo?.author||"Wikimedia Commons")} ↗</a>${photo?` · <a target="_blank" rel="noopener" href="${esc(photo.licenseUrl)}">${esc(photo.license)}</a>`:""}</div>`:"";
    const whLink=wh?.id && site.id!==IL.hub && !p?.references.some(([key])=>key==="ceap")?link("https://whc.unesco.org/en/"+wh.list+"/"+wh.id+"/",whLabel+" · "+wh.id):"";
    const other=IL.counterpart(site.id,arch);
    const cross=other?`<a class="il-jump" href="${arch?"villas.html#":"sites.html#site="}${esc(other)}">${arch?tr("Топ римских вилл","Top Roman villas"):tr("На карте объектов","On the site map")} →</a>`:"";
    const latlon=site.coords.join(",");
    const loc=p?.locator;
    const origin=loc && !loc.grid?link(loc.url,loc.catalog+" · "+loc.number,"il-source",
      loc.catalog==="HMDB"?tr("Положение стенда","Interpretive panel location"):
      loc.contributors?loc.contributors.join(", ")+tr(" и участники · метаданные CC0"," and contributors · metadata CC0"):
      tr("Картографический ориентир","Map reference")):"";
    const links=site.links.filter(l=>!p || !l.url.includes("parks.org.il")).map(l=>link(l.url,l.label,"",
      l.role?ILRecords.roles[l.role][ru?0:1]:
      l.url.includes("wikipedia.org/")?tr("Энциклопедия","Encyclopedia"):
      l.url.includes("whc.unesco.org/")?tr("Реестр ЮНЕСКО","UNESCO register"):"")).join("");
    const researchLinks=p?p.references.map(r=>reference(r,lang,p.mentions?.includes(r[0]))).join(""):"";
    const grid=loc?.grid?'<div class="il-locator">'+esc(loc.catalog||"IAA")+' · '+esc(loc.number)+'<br>ITM · '+loc.grid.join(" / ")+' (EPSG:2039)</div>':"";
    const approx=p?.approx?tr("Ориентир · ","Approximate · "):"";
    const method=loc?.method==="unesco"?tr("Ориентир ЮНЕСКО для всего холма. Вход указан на плане парка.","UNESCO reference for the mound. See the park plan for the entrance."):
      loc?.method==="mound"?tr("Ориентир по границам шурфовки. Метка показывает весь холм.","The marker is based on the pit survey extent and represents the whole mound."):
      loc?.method==="point"?tr("Ориентир раскопа из отчёта IAA.","Excavation reference point from the IAA report."):
      loc?.method==="overlay"?tr("Приблизительное совмещение схем IAA, рис. 1 и 3. Возможна погрешность в десятки метров.","Approximate alignment of IAA Figs. 1 and 3. Positions may be off by tens of metres."):
      loc?.method==="plan"?tr("Ориентир по сетке плана экспедиции","Approximate position read from the excavation grid"):
      loc?.method==="site"?tr("Общая привязка холма. Точное положение здания не установлено.","Reference for the hill as a whole. The exact building position is uncertain."):
      loc?.method==="reference"?tr("Один ориентир из отчёта для всех участков раскопа.","One published map reference for all excavation areas."):
      loc?.method==="survey"?tr("Положение раскопа на сводной карте IAA. Возможна погрешность в десятки метров.","Location on the IAA excavation map. The position may be off by tens of metres."):
      loc?.method==="overviewMap"?tr("Участок по обзорной карте отчёта. Погрешность может достигать десятков метров.","Area read from the report location map. Positions may be off by tens of metres."):
      loc?.method==="scaled"?tr("План совмещён с диапазоном координат отчёта по масштабу и северу. Возможна погрешность в десятки метров.","Plan aligned to the published grid range using its scale and north arrow. Positions may be off by tens of metres."):
      loc?.method==="range"?tr("Середина диапазона координат в отчёте","Midpoint of the published grid range"):"";
    const coords=(method?'<p class="il-locator">'+esc(method)+'</p>':"")+grid+`<div class="il-coords">${approx}${esc(site.coords.join(", "))}</div>`;
    const showMap=!p?.section || (!p.approx && ["apPark","display","garden","trail"].includes(p.accessKind));
    const mapLink=!showMap?"":link("https://www.google.com/maps/search/?api=1&query="+latlon,tr("Показать на Google Картах","View on Google Maps"),"il-map",
      p?.id==="caesarea-harbour"?tr("Акватория порта","Harbour basin"):tr("Место объекта · без маршрута","Site location · no directions"));
    const entrance=IL.byId.get(IL.hub).entrance;
    let visit="";
    if(p?.section){
      const instructions={
        telPark:tr("Национальный парк Тель-Беэр-Шева. Сверьте условия посещения и доступ к подземной части перед поездкой.","Tel Beer Sheva National Park. Check visiting conditions and access to the underground section before travelling."),
        mound:tr("ККЛ описывает прогулку по холму длиной около 2 км. Смотрите с южной стороны в сторону долины Наамана. Большая часть древних сооружений скрыта. Перед поездкой проверьте доступ.","KKL describes a walk of about 2 km. Look south towards the Na‘aman valley. Most ancient structures are hidden. Check access before visiting."),
        apPark:tr("Национальный парк Аполлония. Перед поездкой проверьте часы работы и доступ к тропам.","Apollonia National Park. Check hours and trail access before visiting."),
        restricted:tr("Закрытая территория за пределами паркового маршрута.","Restricted area outside the park route."),
        reserve:tr("Метка у плотины. Для посещения заповедника проверьте часы работы и условия входа на сайте Управления парков.","The pin marks the dam. Check visiting hours and admission on the parks authority website before going."),
        removed:tr("На месте винодельни ничего не сохранилось. На вкладке «Археология» доступны план и фотографии раскопок.","The winepress no longer survives. See the Archaeology tab for the plan and excavation photographs."),
        excavation:tr("Участок археологических работ. Сохранность на поверхности и доступ не подтверждены.","Fieldwork location. Access and visible remains are unconfirmed."),
        area:tr("Показан район находки. Точное место раскопа не установлено.","General find area. The precise dig location is unconfirmed."),
        sea:tr("Подводная разведка. Находки сделаны в море.","Underwater survey area. The finds were made offshore."),
        garden:tr("Сад на ул. Дерех-Кдумим, 23. Дни посещения ограничены. Перед поездкой сверьте расписание музея.","The garden is at 23 Derekh Qedumim. Opening days are limited. Check the museum’s schedule before visiting."),
        display:tr("Мозаика выставлена в саду Яд ле-Баним. Метка указывает на сад.","The mosaic is on display in Yad LaBanim Garden. The marker locates the garden."),
        trail:tr("Перед прогулкой сверьте маршрут и доступ к тропам на сайте управления парков.","Check the route and trail availability with the parks authority."),
        unknown:tr("Свободный доступ к памятнику не подтверждён.","Public access to this site is unconfirmed.")
      };
      visit='<div class="popup-access">'+instructions[p.accessKind]+'</div>';
      if(p.accessKind==="apPark")visit+=reference(["appark"],lang)+
        link("https://waze.com/ul?q=Apollonia%20National%20Park",tr("Найти парк в Waze","Find the park in Waze"),"il-map",tr("По названию парка","By park name"));
      if(p.accessKind==="telPark")visit+=reference(["bsPark"],lang)+reference(["bsPlan","",2],lang);
      if(p.accessKind==="mound")visit+=reference(["akWalk"],lang);
      if(p.accessKind==="reserve")visit+=reference(["tanpark"],lang)+reference(["tanparkhe"],lang);
      if(p.accessKind==="garden")visit+=reference(["kspark"],lang);
      if(p.accessKind==="trail")visit+=reference([p.section==="poleg"?"tpolm":"samres"],lang);
    }else if(p){
      if(p.accessKind==="park"||p.accessKind==="interior"){
        const info=p.accessKind==="interior"?tr("Доступ внутрь святилища уточняйте в парке.","Check access to the shrine with park staff."):
          tr("Национальный парк. Перед поездкой сверьте часы работы и условия входа.","National park. Check hours and admission before visiting.");
        visit=`<div class="popup-access">${info}</div>`+
          link(IL.sources.inpa.url,tr("Посещение парка","Plan your visit"),"il-source","Israel Nature and Parks Authority")+
          link("https://waze.com/ul?q=Caesarea%20National%20Park",tr("Найти парк в Waze","Find the park in Waze"),"il-map",tr("По названию парка, как рекомендует INPA","By park name, as suggested by INPA"));
        if([IL.hub,"caesarea-harbour","caesarea-temple-platform"].includes(p.id))
          visit+=link(entrance.url,tr("Касса у Старого города","Old City ticket office"),"il-map",tr("Ориентир на OpenStreetMap","OpenStreetMap landmark"));
      }else visit='<div class="popup-access">'+tr("Условия посещения этого участка пока не подтверждены.","Visitor access to this location has not been confirmed.")+'</div>';
    }else if(site.access)visit='<div class="popup-access">'+esc(site.access[lang])+'</div>';
    let nearby="";
    if(IL.hubZoom.has(p?.id)){
      const kids=IL.places.filter(s=>s.parent===p.id);
      const area=IL.section(p),label=IL.zones[area][lang];
      nearby=`<a class="il-focus" href="sites.html#${area}" data-il-focus="${area}">${esc(label)} · ${tr("крупным планом","explore")} · ${kids.length} →</a>
      <details class="il-near"><summary>${tr("Места внутри города","Places in the city")}</summary>${kids.map(k=>jump(k.id,k.name[lang])).join("")}</details>`;
    }else if(p){
      const neighbours=new Set([p.related,p.parent,p.overview].filter(Boolean));
      nearby=[...neighbours].map(id=>jump(id,(id===p.related && p.relatedLabel?p.relatedLabel[lang]+" · ":"")+IL.byId.get(id).name[lang])).join("");
      const children=IL.places.filter(s=>s.overview===p.id && !neighbours.has(s.id));
      if(children.length)nearby+='<details class="il-near"><summary>'+tr("Рядом","Nearby")+" · "+children.length+"</summary>"+
        children.map(s=>jump(s.id,s.name[lang])).join("")+"</details>";
      if(IL.inZone(site,"hefer"))nearby+='<a class="il-focus" data-il-focus="hefer" href="sites.html?lang='+esc(lang)+'#hefer">'+tr("Долина Хефер крупным планом","Zoom to Emek Hefer")+" →</a>";
      if(IL.inZone(site,"waterworks"))nearby+='<a class="il-focus" data-il-focus="waterworks" href="sites.html?lang='+esc(lang)+'#waterworks">'+tr("Вода Кесарии · вся подборка","Water for Caesarea · all sites")+" →</a>";
      if(IL.inZone(site,"kfar-saba"))nearby+='<a class="il-focus" data-il-focus="kfar-saba" href="sites.html?lang='+esc(lang)+'#kfar-saba">'+tr("Кфар-Сава крупным планом","Zoom to Kfar Saba")+" →</a>";
      if(IL.inZone(site,"ibreika"))nearby+='<a class="il-focus" data-il-focus="ibreika" href="sites.html?lang='+esc(lang)+'#ibreika">'+tr("Ибрейка крупным планом","Zoom to Ibreika")+" →</a>";
    }
    const key=IL.collectionKey(p?.section), collection=key||(site.id==="akko-ptolemais"?"akko":"");
    if(collection){
      const name=IL.zones[collection][lang];
      nearby+='<a class="il-focus" href="'+collection+'.html?lang='+lang+(key?'#'+p.id:'')+'">'+tr("Коллекция "+name,name+" collection")+" →</a>";
    }
    const paperLink=key?'<a class="il-focus" href="'+key+'.html?lang='+lang+'#ref-'+p.references[0][0]+'">'+tr("Библиография · открыть источник","Bibliography · view entry")+" →</a>":"";
    const shore=p?.shore?link(p.shore.url,tr("Стенд о гавани Себастос","Sebastos harbour panel"),"il-source",p.shore.coords.join(", ")):"";
    const bibliography=p?IL.works(p).map(key=>IL.sources[key].citation).filter(Boolean):[];
    const citations=bibliography.length?`<details class="il-near"><summary>${tr("Библиография","Bibliography")}</summary>${bibliography.map(c=>"<p>"+esc(c)+"</p>").join("")}</details>`:"";
    const science=p?`<p class="il-detail">${esc(p.detail[lang])}</p>`:"";
    const record=(p||arch) && ILRecords.byId.get(site.id);
    const scope=record?`<div class="il-scope">${ILRecords.scopes[record.scope][ru?0:1]}</div>`:"";
    const panel=(key,label)=>`<button type="button" data-il-panel="${key}" aria-pressed="${research===(key==="research")}">${label}</button>`;
    return `<div class="popup-body">
      <h3 class="popup-title">${esc(site.name[lang])}</h3>
      <div class="il-tabs">${panel("overview",tr("Обзор","Overview"))}${panel("research",tr("Археология","Archaeology"))}
        <button type="button" data-share aria-label="${tr("Поделиться","Share")}" title="${tr("Поделиться","Share")}">${ILExplore.icon("share")}</button>
      </div>
      <div class="il-feedback" role="status"></div>
      <div class="il-scroll" data-il-content="overview" ${research?"hidden":""}>
        ${site.name.he?`<div class="popup-he" dir="rtl">${esc(site.name.he)}</div>`:""}
        ${badges?'<div class="popup-badges">'+badges+'</div>':""}${warning}
        ${image}${credit}${meta}
        <p class="popup-desc">${esc(site.desc[lang])}</p>
        ${media}${nearby}${visit}${mapLink}${cross}
      </div>
      <div class="il-scroll" data-il-content="research" ${research?"":"hidden"}>
        ${scope}${science}${evidence(p,lang)}${sketch(p,lang)}${reading(p,lang)}${figures.join("")}${researchLinks}${shore}${origin}${whLink}${links}${paperLink}${citations}${coords}
      </div>
      <div class="il-story" hidden></div>
    </div>`;
  }
  return {card,sizes};
})();
