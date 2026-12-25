// Templates are shared across both collections. Keep access, chronology and scenic rating independent.
const ILCards = (() => {
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const link=(url,label,kind="",hint="")=>`<a class="il-link ${kind}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗${hint?'<small>'+esc(hint)+'</small>':""}</a>`;
  const jump=(id,name)=>`<a class="il-jump" data-il-id="${esc(id)}" href="sites.html#site=${esc(id)}">${esc(name)} →</a>`;
  const formatBytes=(bytes,lang)=>new Intl.NumberFormat(lang,{maximumFractionDigits:1}).format(bytes/1048576)+(lang==="ru"?" МБ":" MB");
  function reference([key,locator,page],lang){
    const ru=lang==="ru", src=IL.sources[key];
    const label=src.title[lang]+(locator?" · "+(key==="pool"?(ru?"с. ":"p. "):["birds","ngad","lupp","rish1"].includes(key)?(ru?"рис. ":"fig. "):"")+locator:"");
    if(src.access==="pdf"){
      const hint=ru?"Прямой PDF · внешний сайт":"Direct PDF · external site";
      const size=src.sizeBytes?formatBytes(src.sizeBytes,lang):(ru?"размер неизвестен":"size unknown");
      return link(src.url+"#page="+page,label,"il-pdf",hint+" · "+size);
    }
    return src.access==="restricted" ?
      link(src.url,label,"il-locked",ru?"Открыта выдержка · для полного текста нужен доступ":"Excerpt available · full text requires access") :
      link(src.url,label,"il-source",ru?"Внешняя страница":"External page");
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
        if(n>0 && el.isConnected)el.querySelector("small").textContent=(lang==="ru"?"Прямой PDF · внешний сайт · ":"Direct PDF · external site · ")+formatBytes(n,lang);
      });
    });
  }
  function card(site,lang,arch,t,meta,research=false){
    const ru=lang==="ru", p=IL.byId.get(site.id), wh=IL.heritage(site), wb=site.region==="west_bank";
    const tr=(a,b)=>ru?a:b;
    const tentative=wh?.list==="tentativelists";
    const groupLabel=p?.tentative===1491?tr(" · крепости крестоносцев, Арсуф"," · Crusader Fortresses, Arsuf"):"";
    const whLabel=t.unescoBadge+(tentative?tr(" · предварительный список"," · Tentative List"):"")+(site.id==="caesarea-promontory-palace"?tr(" города"," (city)"):"")+groupLabel;
    const badges=[
      wh?`<span class="badge b-unesco">★ ${esc(whLabel)}</span>`:"",
      wb?`<span class="badge b-wb">${esc(t.westBankBadge)}</span>`:""
    ].join("");
    const warning=wb?`<div class="popup-warn"><strong>${esc(t.wbWarnTitle)}</strong><span>${esc(t.wbWarnText)}</span></div>`:"";
    const photo=p?.photo;
    const caption=photo?.label?.[lang];
    const media=p?.media?reference([p.media],lang):"";
    const image=site.imageFile?`<div class="popup-img"><img loading="lazy" alt="${esc(caption||site.name[lang])}" src="https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(site.imageFile)}?width=640" onerror="this.parentElement.hidden=true"></div>`:"";
    const credit=site.imageFile?`<div class="il-credit">${caption?'<span class="il-caption">'+esc(caption)+'</span>':""}<a target="_blank" rel="noopener" href="${esc(photo?.url || "https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(site.imageFile))}">${tr("Фото","Photo")} · ${esc(photo?.author||"Wikimedia Commons")} ↗</a>${photo?` · <a target="_blank" rel="noopener" href="${esc(photo.licenseUrl)}">${esc(photo.license)}</a>`:""}</div>`:"";
    const whLink=wh?.id && site.id!==IL.hub && !p?.references.some(([key])=>key==="ceap")?link("https://whc.unesco.org/en/"+wh.list+"/"+wh.id+"/",whLabel+" · "+wh.id):"";
    const other=IL.counterpart(site.id,arch);
    const cross=other?`<a class="il-jump" href="${arch?"index.html#":"sites.html#site="}${esc(other)}">${arch?tr("На карте вилл","On the villas map"):tr("На карте эпох","On the period map")} →</a>`:"";
    const latlon=site.coords.join(",");
    const loc=p?.locator;
    const origin=loc && !loc.grid?link(loc.url,loc.catalog+" · "+loc.number,"il-source",
      loc.catalog==="HMDB"?tr("Положение стенда","Interpretive panel location"):
      loc.contributors?loc.contributors.join(", ")+tr(" и участники · метаданные CC0"," and contributors · metadata CC0"):
      tr("Картографический ориентир","Map reference")):"";
    const links=site.links.filter(l=>!p || !l.url.includes("parks.org.il")).map(l=>link(l.url,l.label)).join("");
    const researchLinks=p?p.references.map(r=>reference(r,lang)).join(""):"";
    const grid=loc?.grid?'<div class="il-locator">IAA · '+esc(loc.number)+'<br>ITM · '+loc.grid.join(" / ")+' (EPSG:2039)</div>':"";
    const approx=p?.approx?tr("Ориентир · ","Approximate · "):"";
    const coords=grid+`<div class="il-coords">${approx}${esc(site.coords.join(", "))}</div>`;
    const showMap=!p?.section || (!p.approx && ["apPark","display","trail"].includes(p.accessKind));
    const mapLink=!showMap?"":link("https://www.google.com/maps/search/?api=1&query="+latlon,tr("Показать на Google Картах","View on Google Maps"),"il-map",
      p?.id==="caesarea-harbour"?tr("Акватория порта","Harbour basin"):tr("Место объекта · без маршрута","Site location · no directions"));
    const entrance=IL.byId.get(IL.hub).entrance;
    let visit="";
    if(p?.section){
      const instructions={
        apPark:tr("Национальный парк Аполлония. Перед поездкой проверьте часы работы и доступ к тропам.","Apollonia National Park. Check hours and trail access before visiting."),
        restricted:tr("Закрытая территория за пределами паркового маршрута.","Restricted area outside the park route."),
        excavation:tr("Участок археологических работ. Сохранность на поверхности и доступ не подтверждены.","Fieldwork location. Access and visible remains are unconfirmed."),
        area:tr("Показан район находки. Точное место раскопа не установлено.","General find area. The precise dig location is unconfirmed."),
        sea:tr("Подводная разведка. Находки сделаны в море.","Underwater survey area. The finds were made offshore."),
        display:tr("Мозаика выставлена в саду Яд ле-Баним. Метка указывает на сад.","The mosaic is on display in Yad LaBanim Garden. The marker locates the garden."),
        trail:tr("Перед прогулкой сверьте маршрут и доступ к тропам на сайте управления парков.","Check the route and trail availability with the parks authority."),
        unknown:tr("Свободный доступ к памятнику не подтверждён.","Public access to this site is unconfirmed.")
      };
      visit='<div class="popup-access">'+instructions[p.accessKind]+'</div>';
      if(p.accessKind==="apPark")visit+=reference(["appark"],lang)+
        link("https://waze.com/ul?q=Apollonia%20National%20Park",tr("Найти парк в Waze","Find the park in Waze"),"il-map",tr("По названию парка","By park name"));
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
      nearby=[p.related,p.parent].filter(Boolean).map(id=>jump(id,IL.byId.get(id).name[lang])).join("");
    }
    const shore=p?.shore?link(p.shore.url,tr("Стенд о гавани Себастос","Sebastos harbour panel"),"il-source",p.shore.coords.join(", ")):"";
    const bibliography=p?.references.map(([key])=>IL.sources[key].citation).filter(Boolean)||[];
    const citations=bibliography.length?`<details class="il-near"><summary>${tr("Библиография","Bibliography")}</summary>${bibliography.map(c=>"<p>"+esc(c)+"</p>").join("")}</details>`:"";
    const science=p?`<p class="il-detail">${esc(p.detail[lang])}</p>`:"";
    const panel=(key,label)=>`<button type="button" data-il-panel="${key}" aria-pressed="${research===(key==="research")}">${label}</button>`;
    return `<div class="popup-body">
      <h3 class="popup-title">${esc(site.name[lang])}</h3>
      <div class="il-tabs">${panel("overview",tr("Обзор","Overview"))}${panel("research",tr("Археология","Archaeology"))}</div>
      <div class="il-scroll" data-il-content="overview" ${research?"hidden":""}>
        ${site.name.he?`<div class="popup-he" dir="rtl">${esc(site.name.he)}</div>`:""}
        ${badges?'<div class="popup-badges">'+badges+'</div>':""}${warning}
        ${image}${credit}${meta}
        <p class="popup-desc">${esc(site.desc[lang])}</p>
        ${nearby}${media}${visit}${mapLink}${cross}
      </div>
      <div class="il-scroll" data-il-content="research" ${research?"":"hidden"}>
        ${science}${researchLinks}${shore}${origin}${whLink}${links}${citations}${coords}
      </div>
    </div>`;
  }
  return {card,sizes};
})();
