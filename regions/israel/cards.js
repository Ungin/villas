// Templates are shared across both collections. Keep access, chronology and scenic rating independent.
const ILCards = (() => {
  const pub=StrataPublications;
  const index=pub.keyed(IL.sources,IL.places,ILRecords.work);
  const esc = StrataCard.escape;
  const link=(url,label,kind="",hint="")=>`<a class="il-link ${kind}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗${hint?'<small>'+esc(hint)+'</small>':""}</a>`;
  const jump=(id,name)=>`<a class="il-jump" data-il-id="${esc(id)}" href="sites.html#site=${esc(id)}">${esc(name)} →</a>`;
  // A boolean on an older record does not identify which UNESCO list applies.
  function heritageLabel(site,lang,compact=false){
    const wh=IL.heritage(site);
    if(!wh)return "";
    if(lang==="he"){
      const status=wh.list==="unknown"?"המעמד לא צוין":wh.list==="list"?"מורשת עולמית":"הרשימה הטנטטיבית";
      const group=wh.id===1491?" · מכלול ארסוף":site.id==="caesarea-promontory-palace"?" · העיר קיסריה":"";
      return "אונסק״ו · "+status+(compact?"":group);
    }
    const tr=(ru,en)=>lang==="ru"?ru:en;
    const prefix=tr("ЮНЕСКО · ","UNESCO · ");
    if(wh.list==="unknown")return prefix+tr("статус не уточнён","status unspecified");
    const listed=wh.list==="list";
    const status=listed?tr("Всемирное наследие","World Heritage"):
      tr("предварительный список","Tentative List");
    if(compact)return prefix+status;
    const group=wh.id===1491?tr(" · ансамбль Арсуфа"," · Arsuf ensemble"):
      site.id==="caesarea-promontory-palace"?tr(" · город Кесария"," · city of Caesarea"):"";
    return prefix+status+group;
  }
  function pinLabel(p,lang){
    const tr=(ru,en)=>lang==="ru"?ru:en;
    if(!p)return tr("Точность не указана","Precision unspecified");
    if(p.locator?.catalog==="HMDB")return tr("Метка у стенда","Sign location");
    if(p.accessKind==="area")return tr("Район раскопок","General dig area");
    if(p.approx)return tr("Примерная привязка","Approximate location");
    return "";
  }
  function reference([key,locator,page],lang,mention=false){
    const ru=lang==="ru", {record:src,resource}=index.publication(key);
    if(lang==="he"){
      const role=ILRecords.roles[ILRecords.sourceRole.get(key)][2];
      const hint=role+(mention?" · אזכור בגוף הטקסט":"");
      const label=src.title.he||src.title.en;
      const text=label+(locator?" · "+locator:"");
      if(resource.linkType==="pdf" && resource.access!=="restricted"){
        const size=pub.formatSize(resource,lang)??"גודל לא ידוע";
        return link(pub.citationUrl(src,page),text,"il-pdf",hint+" · PDF · "+size);
      }
      return resource.access==="restricted"?link(src.href,text,"il-locked",hint+" · הגישה לטקסט המלא מוגבלת"):
        link(src.href,text,"il-source",hint);
    }
    const role=ILRecords.roles[ILRecords.sourceRole.get(key)][ru?0:1];
    const hint=role+(mention?(ru?" · упоминание в тексте":" · contextual mention"):"");
    const figure=["birds","ngad","lupp","rish1"].includes(key) && !mention;
    const label=src.title[lang]+(locator?" · "+(key==="pool"?(ru?"с. ":"p. "):figure?(ru?"рис. ":"fig. "):"")+locator:"");
    if(resource.linkType==="pdf" && resource.access!=="restricted"){
      const size=pub.formatSize(resource,lang)??(ru?"размер неизвестен":"size unknown");
      return link(pub.citationUrl(src,page),label,"il-pdf",hint+" · PDF · "+size);
    }
    return resource.access==="restricted" ?
      link(src.href,label,"il-locked",hint+(ru?" · доступна выдержка, полный текст ограничен":" · excerpt available, full text restricted")) :
      link(src.href,label,"il-source",hint);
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
        if(Number.isSafeInteger(n) && n>0 && el.isConnected){
          const hint=el.querySelector("small");
          hint.textContent=hint.textContent.replace(/[^·]+$/," "+pub.formatSize({bytes:n},lang));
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
    const ru=lang==="ru";
    const items=[...others].map(([other,keys])=>{
      const titles=keys.map(key=>{
        const report=ILRecords.sourceRole.get(key)==="report";
        const label=report?(ru?"Тот же отчёт":"Same field report"):(ru?"Та же работа":"Same study");
        const mention=[p,other].some(place=>place.mentions?.some(id=>ILRecords.work(id)===key));
        const note=mention?(ru?" · косвенное упоминание":" · contextual mention"):"";
        return `<small>${label}${note} · ${esc(IL.sources[key].title[lang])}</small>`;
      }).join("");
      return `<li>${jump(other.id,other.name[lang])}${titles}</li>`;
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
  function bibliography(item,place,title){
    if(!place)return "";
    const rows=pub.bibliography(index,place.id);
    if(!rows.length)return "";
    const papers=rows.filter(row=>!["photo","guide"].includes(ILRecords.sourceRole.get(row.key)));
    const download=StrataCard.download(item,papers,pub,"il-link");
    const items=rows.map(row=>{
      const doi=pub.doiUrl(row);
      const link=doi?` <a href="${esc(doi)}" target="_blank" rel="noopener noreferrer"><bdi>DOI ${esc(row.doi)}</bdi></a>`:"";
      return `<p><bdi>${esc(row.citation)}</bdi>${link}</p>`;
    });
    return `<details class="il-near"><summary>${title}</summary>${download}${items.join("")}</details>`;
  }
  function model(site,lang,arch){
    const info=arch?ILRecords.byId.get(site.id):null;
    return StrataCard.model(site,{region:"israel",view:arch?"atlas":"villas",lang,
      scope:info?.scope,level:info?.level,topics:info?.type,
      accessCode:arch?ILGuide.entry(site).access:null});
  }
  function card(site,lang,arch,t,meta,research=false){
    if(lang==="he"){
      const p=IL.byId.get(site.id);
      const brief=ILHebrew.entry(site,arch);
      const item=model(brief,lang,arch);
      const refs=(p?.references||[]).map(r=>reference(r,lang,p.mentions?.includes(r[0]))).join("");
      return ILHebrew.card(site,arch,t,research,item,refs+bibliography(item,p,"ביבליוגרפיה"));
    }
    const item=model(site,lang,arch);
    const ru=lang==="ru", p=IL.byId.get(site.id), wh=IL.heritage(site), wb=site.region==="west_bank";
    const tr=(a,b)=>ru?a:b;
    const whLabel=heritageLabel(site,lang);
    const badges=[
      wh?`<span class="badge b-unesco" data-registry="${wh.list}">${esc(whLabel)}</span>`:"",
      wb?`<span class="badge b-wb">${esc(t.westBankBadge)}</span>`:""
    ].join("");
    const warning=wb?`<div class="popup-warn"><strong>${esc(t.wbWarnTitle)}</strong><span>${esc(t.wbWarnText)}</span></div>`:"";
    const photo=p?.photo;
    const caption=photo?.label?.[lang];
    const figures=(p?.figures||[]).map(fig=>link(fig.url,fig[lang],"il-figure",
      tr("Рис. ","Fig. ")+fig.n+tr(" · IAA · изображение на внешнем сайте"," · IAA · external image")));
    const media=figures[0] || (p?.media?reference([p.media],lang):"");
    const image=site.imageFile?`<div class="popup-img"><img loading="lazy" alt="${esc(caption||item.title)}" src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(site.imageFile)}?width=640" onerror="this.parentElement.hidden=true"></div>`:"";
    const credit=site.imageFile?`<div class="il-credit">${caption?'<span class="il-caption">'+esc(caption)+'</span>':""}<a target="_blank" rel="noopener" href="${esc(photo?.url || "https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(site.imageFile))}">${tr("Фото","Photo")} · ${esc(photo?.author||"Wikimedia Commons")} ↗</a>${photo?` · <a target="_blank" rel="noopener" href="${esc(photo.licenseUrl)}">${esc(photo.license)}</a>`:""}</div>`:"";
    const whLink=wh?.id && site.id!==IL.hub && !p?.references.some(([key])=>key==="ceap")?link("https://whc.unesco.org/en/"+wh.list+"/"+wh.id+"/",whLabel+" · "+wh.id):"";
    const other=IL.counterpart(site.id,arch);
    const cross=other?`<a class="il-jump" href="${arch?"villas.html":"sites.html"}?lang=${lang}#${arch?"":"site="}${esc(other)}">${arch?tr("Виллы и виды","Villas &amp; views"):tr("На карте объектов","On the site map")} →</a>`:"";
    const latlon=item.coords.join(",");
    const loc=p?.locator;
    const origin=loc && !loc.grid?link(loc.url,loc.catalog+" · "+loc.number,"il-source",
      loc.catalog==="HMDB"?tr("Положение стенда","Interpretive panel location"):
      loc.contributors?loc.contributors.join(", ")+tr(" и участники · метаданные CC0"," and contributors · metadata CC0"):
      tr("Картографический ориентир","Map reference")):"";
    const links=item.links.filter(l=>!p || !l.url.includes("parks.org.il")).map(l=>link(l.url,l.label,"",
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
    const coords=(method?'<p class="il-locator">'+esc(method)+'</p>':"")+grid+`<div class="il-coords">${approx}${esc(item.coords.join(", "))}</div>`;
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
        removed:tr("На месте винодельни ничего не сохранилось. На вкладке «Источники» доступны план и фотографии раскопок.","The winepress no longer survives. See the Sources tab for the plan and excavation photographs."),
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
    }else if(item.access.note)visit='<div class="popup-access">'+esc(item.access.note)+'</div>';
    // Keep the destination of a transferred find next to its original context.
    const related=p?.relatedLabel?jump(p.related,p.relatedLabel[lang]+" · "+IL.byId.get(p.related).name[lang]):"";
    let nearby="";
    if(IL.hubZoom.has(p?.id)){
      const kids=IL.places.filter(s=>s.parent===p.id);
      const area=IL.section(p),label=IL.zones[area][lang];
      nearby=`<a class="il-focus" href="sites.html#${area}" data-il-focus="${area}">${esc(label)} · ${tr("крупным планом","explore")} · ${kids.length} →</a>
      <details class="il-near"><summary>${tr("Места внутри города","Places in the city")}</summary>${kids.map(k=>jump(k.id,k.name[lang])).join("")}</details>`;
    }else if(p){
      const neighbours=new Set([p.related,p.parent,p.overview].filter(Boolean));
      nearby=[...neighbours].filter(id=>!related||id!==p.related).map(id=>jump(id,IL.byId.get(id).name[lang])).join("");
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
    const citations=bibliography(item,p,tr("Библиография","Bibliography"));
    const science=p?`<p class="il-detail">${esc(p.detail[lang])}</p>`:"";
    const record=(p||arch) && ILRecords.byId.get(site.id);
    const scope=record?`<span class="il-scope">${ILRecords.scopes[record.scope][ru?0:1]}</span>`:"";
    const precision=pinLabel(p,lang);
    const context=scope||precision?`<div class="il-context">${scope}${precision?`<span class="il-precision">${precision}</span>`:""}</div>`:"";
    // A scenic rating does not imply visitor access. Only use a guide entry for a
    // shared, classified location. Older villa records contain no access field.
    const access=!arch && record && typeof ILGuide!=="undefined"?ILGuide.accessLabel(site,lang):"";
    const villaInfo=arch?"":`<div class="il-villa-access">${esc(access||tr("Доступ не уточнён","Access not recorded"))}</div>`;
    const heading=title=>`<h4 class="il-heading">${title}</h4>`;
    const title=key=>"il-"+esc(site.id)+"-"+key;
    const panel=(key,label)=>`<button type="button" data-il-panel="${key}" aria-controls="${title(key)}" aria-pressed="${research===(key==="research")}">${label}</button>`;
    const expand=tr("Режим чтения","Reading mode");
    const overview=tr("Обзор","Overview"), sources=tr("Источники","Sources");
    return `<div class="popup-body">
      ${StrataCard.heading(item)}
      <div class="il-tabs" role="group" aria-label="${tr("Карточка","Entry")}">
        ${panel("overview",overview)}${panel("research",sources)}
        <button type="button" data-expand-card aria-pressed="false" aria-label="${expand}" title="${expand}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>
            <path d="M9 4v5H4m16 0h-5V4M9 20v-5H4m16 0h-5v5"/>
          </svg>
        </button>
        <button type="button" data-share aria-label="${tr("Поделиться","Share")}" title="${tr("Поделиться","Share")}">${ILExplore.icon("share")}</button>
      </div>
      <div class="il-feedback" role="status"></div>
      <div class="il-scroll" id="${title("overview")}" data-il-content="overview" role="region" tabindex="0" aria-label="${overview}" ${research?"hidden":""}>
        ${warning}${context}
        <div class="il-summary">${villaInfo}${typeof meta==="function"?meta(item):meta}</div>
        ${related}
        ${site.name.he?`<div class="popup-he" lang="he" dir="rtl">${esc(site.name.he)}</div>`:""}
        ${badges?'<div class="popup-badges">'+badges+'</div>':""}
        ${image}${credit}
        ${StrataCard.description(item)}
        ${nearby}${visit}${mapLink}${media}${cross}
      </div>
      <div class="il-scroll" id="${title("research")}" data-il-content="research" role="region" tabindex="0" aria-label="${sources}" ${research?"":"hidden"}>
        ${context}${science?heading(tr("Археология","Archaeology"))+science:""}
        ${paperLink}${evidence(p,lang)}${sketch(p,lang)}${reading(p,lang)}
        ${researchLinks||links||whLink||shore?heading(tr("Публикации и ссылки","References and links")):""}
        ${researchLinks}${citations}${shore}${whLink}${links}
        ${figures.length?heading(tr("Иллюстрации","Figures"))+figures.join(""):""}
        ${heading(tr("Привязка","Location"))}${origin}${coords}
      </div>
      <div class="il-story" hidden></div>
    </div>`;
  }
  return {model,card,sizes,heritageLabel};
})();
