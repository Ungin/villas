// Editorial resources for each location. References to a parent place are labelled by name.
"use strict";
const BODRUM_GUIDE = (() => {
  const diler = "https://www.academia.edu/42482721/EARLY_IRON_AGE_TERMERA_ASARLIK_";
  const carstens = "https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Halicarnassus-Carstens2011.pdf#page=";
  const dock = BODRUM_REFS.dock[1]+"#page=";
  const trails = {
    gurece:"https://tr.wikiloc.com/gezi-yuruyus-rotalari/telmissos-kenti-karakol-yapisi-gurece-169424139",
    "madnasa-rock-tombs":"https://www.wikiloc.com/hiking-trails/madnasa-antik-kenti-52-basamak-kilisesi-turkbuku-160193039",
    "pedasa-acropolis":"https://tr.wikiloc.com/gezi-yuruyus-rotalari/yokusbasi-gebe-kilise-pedasa-yokusbasi-leleg-yolu-90579411",
    myndos:"https://tr.wikiloc.com/gezi-yuruyus-rotalari/myndos-antik-kenti-gumusluk-koyu-169002339",
    termera:"https://www.wikiloc.com/hiking-trails/bodrum-turgutreis-mandira-koyu-termera-asar-kale-akcaalan-dag-rotasi-158056899",
    aspat:"https://www.wikiloc.com/hiking-trails/aspat-strobilos-kalesi-143336694",
    alacain:"https://tr.wikiloc.com/gezi-yuruyus-rotalari/yalikavak-kudur-yarimadasi-panaramus-kaya-mezarlari-bayrak-tepesi-128571690",
    peynircicegi:"https://tr.wikiloc.com/gezi-yuruyus-rotalari/52-basamakli-kilise-peynircicegi-magarasi-68247519"
  };
  const articles = {
    ...Object.fromEntries(BODRUM_SITES.filter(s=>s.area==="pedasa").map(s=>[s.id,"Pedasa"])),
    ...Object.fromEntries(BODRUM_SITES.filter(s=>s.area==="hal").map(s=>[s.id,"Halicarnassus"])),
    "hal-mausoleum":"Mausoleum at Halicarnassus", "hal-zephyrion":"Bodrum Castle",
    ...Object.fromEntries(BODRUM_SITES.filter(s=>s.area==="myndos").map(s=>[s.id,"Myndus"])),
    termera:"Termera", "asarlik-necropolis":"Termera", "geris-burgaztepe":"Geriş, Bodrum",
    "geris-press":"Geriş, Bodrum", "pasa-harbour":"Küdür Peninsula", alacain:"Küdür Peninsula",
    "koyunbaba-quarry":"Gümüşlük", "koyunbaba-dock":"Gümüşlük", bozdag:"Myndus",
    aspat:"Strobilos", gurece:"Telmessos (Caria)", peynircicegi:"Gündoğan, Bodrum",
    madnasa:"Madnasa", "madnasa-rock-tombs":"Göltürkbükü", "kucuk-tavsan":"Küçük Tavşan Adası"
  };
  const harbourPhoto = ["Аэрофото двух гаваней · рис. 2","Both harbours from above · fig. 2",MYNDOS_PDF.ports+"#page=10"];
  const wreckPhotos = ["Подводные фото · рис. 4–6","Underwater photographs · figs. 4–6",MYNDOS_PDF.ports+"#page=13"];
  const cityPlan = ["План Минда и цистерна · с. 179","City and cistern plans · p. 179",BODRUM_REFS.myndosSurvey[1]];
  const halMap=["Карта раскопок · рис. 1","Excavation map · fig. 1",BODRUM_REFS.halReport[1]];
  const burial=["Камера T1 и фотография T79 · рис. 37–38","T1 plan and T79 photo · figs 37–38",BODRUM_REFS.pedasaWest[1]];
  const resources = {
    aspat:[["Фото холма с запада · рис. 2","Hill from the west · fig. 2",BODRUM_REFS.aspatView[1]]],
    gurece:[["Фото с маршрута к башне","Photos on the trail to the tower",trails.gurece]],
    "madnasa-rock-tombs":[["Фото окрестностей Маднасы","Landscape photos around Madnasa",trails["madnasa-rock-tombs"]]],
    "pedasa-acropolis":[["План укреплений · рис. 16","Acropolis plan · fig. 16",BODRUM_REFS.pedasa[1]],
      ["Башни и южные ворота · рис. 18","Towers and south gate · fig. 18",PEDASA_PDF+"#page=57"]],
    "pedasa-athena":[["Сторожевое здание · рис. 19","Guardhouse · fig. 19",PEDASA_PDF+"#page=57"]],
    "pedasa-t1":[burial],"pedasa-t79":[burial],
    "pedasa-t46":[["Отчёт раскопок · с. 41","Excavation report · p. 41",BODRUM_REFS.pedasa2018[1]]],
    "hal-myndos":[["Стены и ворота · рис. 1–2","Defences and gate · figs 1–2",BODRUM_REFS.halWall[1]]],
    "hal-mausoleum":[["План и разрез · рис. 1–3","Plan and section · figs 1–3",BODRUM_REFS.halMaus[1]],
      ["Сайт музея","Museum website","https://www.muze.gov.tr/muze-detay?DistId=MAU&SectionId=MAU02"]],
    "hal-theatre":[["Театр · сайт музея","Theatre · museum website","https://muze.gov.tr/muze-detay?distId=MRK&sectionId=MBA01"]],
    "hal-west":[["Гробница № 2 и мозаика · рис. 6","Tomb 2 and mosaic · fig. 6",BODRUM_REFS.halNec[1]]],
    "hal-charidemos":[["Фото мозаик и надписи · рис. 4–6","Mosaics and inscription · photos 4–6",BODRUM_REFS.charidemos[1]],["План дома · рис. 2","House plan · fig. 2",HAL_REPORT+"#page=4"]],
    "hal-hospital":[["Фото мозаик под стеклом · Anadolu","Mosaics under glass · Anadolu photos","https://www.aa.com.tr/en/culture/turkey-hospital-features-historical-remains-mosaics/1536359"],halMap],"hal-stadium":[["Стадион · план города","Stadium · city plan",HAL_PROJECT]],
    "hal-port":[["План гавани · рис. 1","Harbour plan · fig. 1",BODRUM_REFS.halWall[1]]],
    "hal-salmakis":[["Фото источника, план и надпись","Fountain photos, plan and inscription",BODRUM_REFS.halSal[1]]],
    "hal-zephyrion":[["Мозаика V века · фото 3–5","5th-century mosaic · photos 3–5",BODRUM_REFS.zephyrion[1]],["Башни и надписи","Towers and inscriptions",BODRUM_REFS.halApollo[1]]],
    myndos:[cityPlan,harbourPhoto],
    "myndos-east":[harbourPhoto],
    "myndos-west":[harbourPhoto,wreckPhotos],
    "myndos-wreck-i":[wreckPhotos],
    "myndos-wreck-ii":[wreckPhotos],
    "myndos-asar":[["План раскопок · с. 168","Excavation plan · p. 168",BODRUM_REFS.island[1]],["Мозаика · рис. 8–9","Mosaic · figs. 8–9",MYNDOS_PDF.mosaic+"#page=6"]],
    "myndos-spring":[["Фото до раскопок · с. 624, рис. 2","Before excavation · photo 2, p. 624","https://dergipark.org.tr/en/download/article-file/1437910"],["Комплекс у порта · с. 562","Port complex · p. 562",MYNDOS_PDF.apse+"#page=10"]],
    "myndos-apse":[["План и разрез апсиды · с. 567","Apse plan and section · p. 567",BODRUM_REFS.apse[1]],["Фото · рис. 6","Photograph · fig. 6",MYNDOS_PDF.mosaic+"#page=5"]],
    "myndos-north":[["Расположение некрополей · с. 114, рис. 3","Cemeteries · p. 114, fig. 3",BODRUM_REFS.graves[1]]],
    "myndos-church":[cityPlan],
    termera:[
      ["План акрополя · с. 528, рис. 8","Acropolis plan · p. 528, fig. 8",diler],
      ["Фото ворот · рис. 2","Gate photograph · fig. 2",carstens+4]
    ],
    "asarlik-necropolis":[
      ["Обмер Патона · план и разрез A","Paton · plan and section of A",carstens+5],
      ["Фото погребальной камеры · рис. 3","Chamber photograph · fig. 3",carstens+4]
    ],
    "geris-burgaztepe":[["План · AST 33/1, с. 164, Harita 2","Plan · AST 33/1, p. 164, Harita 2",BODRUM_REFS.geris[1]]],
    "geris-press":[["Фото установки · рис. 55","Oil press · fig. 55",BODRUM_REFS.presses[1]]],
    "pasa-harbour":[["Фото пресса у бухты · рис. 52","Photo of the press by the bay · fig. 52",BODRUM_REFS.presses[1]]],
    "koyunbaba-quarry":[["Фото каменоломни · рис. 3","Quarry photograph · fig. 3",dock+3]],
    "koyunbaba-dock":[["План и вид причала · рис. 1","Dock plan and view · fig. 1",dock+2],["Фото двух фасадов · рис. 4–5","Two faces of the dock · figs. 4–5",dock+4]],
    "kucuk-tavsan":[["Фото росписей · AST 16/1, с. 183, рис. 3–4","Painting photos · AST 16/1, p. 183, figs. 3–4",BODRUM_REFS.basilica[1]]]
  };
  // Deliberately relative descriptions. No coordinate is assigned from a caption or a bearing alone.
  const features = [
    ["Главные ворота","Main gate","Юго-западная стена и вид от входа.","Southwest wall and the view from the entrance.","Diler 2019 · 527–528 · fig. 6–7",diler],
    ["Скальная гробница","Rock-cut tomb","К северу от главных ворот, совсем рядом с ними.","Just north of the main gate.","Diler 2019 · 528 · fig. 9",diler],
    ["Южная терраса","Southern terrace","Укрепление на южной стороне акрополя.","Fortification on the south side of the acropolis.","Diler 2019 · 527 · fig. 5",diler],
    ["Цистерна","Cistern","На площадке вершины. Стенами расширили вырубленную в скале ёмкость.","On the summit terrace. Additional walls enlarged the rock-cut tank.","AST 37/3 · 369",BODRUM_REFS.survey[1]],
    ["Камерная гробница","Chamber tomb","Верхняя часть западного склона акрополя.","High on the west slope of the acropolis.","Diler 2019 · 529 · fig. 10",diler],
    ["Круглая гробница","Round tomb","Урочище Чалылык, около 500 м к западу от акрополя. Вход обращён на северо-восток.","Çalılık, about 500 m west of the acropolis. The entrance faces northeast.","AST 31/2 · 421–422",BODRUM_REFS.tel[1]]
  ];
  function link(label,url) {
    const a=document.createElement("a");
    a.textContent=label+" ↗"; a.href=url; a.target="_blank"; a.rel="noopener noreferrer";
    return a;
  }
  function openPlan(ru,tomb) {
    const dialog=document.createElement("dialog");
    dialog.className="bd-plans";
    dialog.setAttribute("aria-labelledby","bd-heading");
    const t=(r,e)=>ru?r:e;
    dialog.innerHTML=`
      <header><div><small>TERMERA · ASARLIK</small><h2 id="bd-heading">${t("Акрополь и некрополь","Acropolis and necropolis")}</h2></div>
      <button type="button" aria-label="${t("Закрыть","Close")}">×</button></header>
      <nav><button type="button">${t("Ориентиры","Landmarks")} · 6</button><button type="button">${t("Гробница A","Tomb A")}</button></nav>
      <section><p>${t("Положение объектов дано относительно холма и ворот. Номера рисунков ведут к публикациям.","Locations are relative to the hill and gate. Figure references link to the publications.")}</p></section>
      <section><p>${t("Вид сверху по обмеру У. Патона 1887 года. Размеры переведены из футов и дюймов.","Plan based on W. Paton’s 1887 survey. Dimensions converted from feet and inches.")}</p>
      <svg viewBox="0 0 360 173" role="img" aria-label="${t("План гробницы A. Камера слева, коридор справа.","Plan of Tomb A. Chamber on the left, passage on the right.")}">
        <path fill="#e7d8b6" d="M24 29H136V125H24Z"/>
        <path fill="#c7ddd2" d="M136 52H318V102H136Z"/>
        <path fill="none" stroke="#5d4831" stroke-width="3" d="M318 52H140V56H136V29H24V125H136V98H140V102H318"/>
        <g text-anchor="middle" font-size="12" fill="#382e21">
          <text x="80" y="72" font-weight="bold">${t("Камера","Chamber")}</text><text x="80" y="89">${t("2,44 × 2,08 м","2.44 × 2.08 m")}</text>
          <text x="229" y="72" font-weight="bold">${t("Коридор","Passage")}</text><text x="229" y="89">${t("3,96 м","3.96 m")}</text>
          <text x="159" y="142">${t("Проём 0,91 м","Door 0.91 m")}</text>
          <path stroke="#5d4831" fill="none" d="M138 99V127M268 140v6h46v-6"/><text x="291" y="161">1 ${t("м","m")}</text>
        </g>
      </svg><p>${t("Коридор был перекрыт плитами. Стены камеры сходились кверху, а две крупные плиты закрывали оставшийся проём. Положение гробницы A на местности точно не установлено.","Slabs roofed the passage. The chamber walls narrowed towards the top, leaving an opening spanned by two large slabs. The exact location of Tomb A remains uncertain.")}</p></section>`;
    const [land,plan]=dialog.querySelectorAll("section");
    const tabs=dialog.querySelectorAll("nav button");
    const show=second=>{
      land.hidden=second; plan.hidden=!second;
      tabs.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===Number(second))));
    };
    tabs.forEach((b,i)=>b.onclick=()=>show(i===1));
    land.append(link(t("План акрополя · с. 528, рис. 8","Acropolis plan · p. 528, fig. 8"),diler));
    for(const [r,e,dr,de,ref,url] of features) {
      const row=document.createElement("article"), title=document.createElement("strong");
      title.textContent=t(r,e);
      row.append(title,t(dr,de)," ",link(ref,url));
      land.append(row);
    }
    plan.append(link(t("Оригинал · план и разрез","Original · plan and section"),carstens+5));
    show(tomb);
    dialog.querySelector("header button").onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog); dialog.showModal();
  }
  // Local survey frame only. The grid on the printed plan does not provide a GPS transform.
  function openAsar(ru) {
    const t=(a,b)=>ru?a:b;
    const dialog=document.createElement("dialog");
    dialog.className="bd-plans";
    dialog.setAttribute("aria-labelledby","bd-asar-title");
    const spots=[
      [94,141,t("Вершина","Summit"),t("В раскопе у башни нашли церковь. Геометрическая мозаика лучше всего сохранилась в центральном нефе. Поздняя стена пересекла более раннее здание.","The tower trench revealed a church, with geometric mosaics best preserved in the central nave. A later wall cut across the earlier building."),t("Мозаика · рис. 8–9","Mosaic · figs. 8–9"),MYNDOS_PDF.mosaic+"#page=6"],
      [111,87,t("Первая терраса","First terrace"),t("Сразу под вершиной склон выравнивается. Здесь археологи открыли второй раскоп. На том же листе внизу опубликован детальный план погребальных сооружений.","The first flat area below the summit became the second excavation trench. The lower part of the same sheet gives a detailed plan of funerary structures."),t("План погребений · чертёж 2","Burial plan · drawing 2"),BODRUM_REFS.island[1]],
      [250,66,t("Связь с берегом","Mainland link"),t("На мелководье между островом и берегом прослеживается стена. По одной из версий она смягчала удары волн. На аэрофотографии её обозначили цифрой 1.","A wall crosses the shallows towards the mainland. It may have helped break incoming waves. Look for number 1 on the aerial photograph."),t("Аэрофото · рис. 2","Aerial photograph · fig. 2"),harbourPhoto[2]]
    ];
    dialog.innerHTML=`
      <header><div><small>MYNDOS · ASAR ADASI</small><h2 id="bd-asar-title">${t("Остров у входа в гавань","An island at the harbour entrance")}</h2></div>
      <button type="button" aria-label="${t("Закрыть","Close")}">×</button></header>
      <section><p>${t("Схема по плану раскопок 2009 года. Выберите номер, чтобы рассмотреть участок.","Sketch based on the 2009 excavation plan. Choose a number to explore the site.")}</p>
      <div class="bd-island"><svg viewBox="0 0 360 226" aria-hidden="true">
        <rect width="360" height="226" rx="10" fill="#c8dedb"/>
        <g fill="none" stroke="#8cb2ae" opacity=".55" stroke-dasharray="2,4">
          <path d="M30 0V226M90 0V226M150 0V226M210 0V226M270 0V226M330 0V226M0 30H360M0 90H360M0 150H360M0 210H360"/>
        </g>
        <path fill="#eee2c4" stroke="#957f53" stroke-width="1.5" d="M52 111L64 101 58 94 80 86 94 75 118 72 143 78 165 73 190 78 219 80 252 71 251 86 210 91 194 102 184 119 161 131 142 127 121 145 125 150 123 164 106 180 81 181 59 172 51 150 44 131Z"/>
        <g stroke="#bca677" fill="none">
          <path d="M54 125 Q66 88 109 82 T181 84 Q183 117 153 122 T113 157 Q107 186 71 166 T54 125Z"/>
          <path d="M61 121 Q78 92 110 90 T161 93 Q150 108 136 117 T107 152 Q100 171 80 159 T61 121Z"/>
          <path d="M72 120 Q81 97 107 98 T129 110 L106 139 Q99 158 82 148Z"/>
        </g>
        <path d="M80 118L97 117 100 145 83 148ZM67 94L89 87 109 86M168 121L231 86M226 84L342 89" fill="none" stroke="#6c553b" stroke-width="2.5"/>
        <g fill="#295a58" font-size="11" text-anchor="middle"><text x="180" y="30">${t("ВОСТОЧНАЯ ГАВАНЬ","EAST HARBOUR")}</text><text x="274" y="148">${t("Эгейское море","Aegean Sea")}</text></g>
        <path d="M267 193v6h60v-6" fill="none" stroke="#295a58" stroke-width="2"/><text x="296" y="188" font-size="12" text-anchor="middle" fill="#295a58">≈ 50 ${t("м","m")}</text>
      </svg></div>
      <article aria-live="polite"></article>
      <footer>${t("Ориентиры даны относительно друг друга. Выход на остров закрыт.","Relative positions only. The island is closed to visitors.")}</footer></section>`;
    const panel=dialog.querySelector("article"), surface=dialog.querySelector(".bd-island");
    const buttons=spots.map(([x,y,title,desc,label,url],i)=>{
      const b=document.createElement("button");
      b.type="button";
      b.setAttribute("aria-label",(i+1)+" · "+title);
      b.textContent=i+1;
      b.style.left=(x/360*100)+"%";
      b.style.top=(y/226*100)+"%";
      b.onclick=()=>{
        buttons.forEach(item=>item.setAttribute("aria-pressed",String(item===b)));
        const heading=document.createElement("strong");
        heading.textContent=(i+1)+" · "+title;
        panel.replaceChildren(heading,desc," ",link(label,url));
      };
      surface.append(b);
      return b;
    });
    buttons[0].click();
    dialog.querySelector("header button").onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog); dialog.showModal();
  }
  function append(body,site,ru) {
    const id=site.id;
    const box=document.createElement("div");
    box.className="bd-resources";
    if (site.area==="hal" || site.area==="pedasa") {
      const explore=document.createElement("button");
      explore.type="button";
      explore.textContent=ru?"Археология · открыть на карте":"Archaeology · show on map";
      explore.onclick=()=>BODRUM_ARCH.open(site.area,id);
      box.append(explore);
    }
    if (site.area==="myndos") {
      const plan=document.createElement("button");
      plan.type="button";
      plan.textContent=ru?"Остров Асар · схема раскопок":"Asar Island · excavation sketch";
      plan.onclick=()=>openAsar(ru);
      box.append(plan);
    }
    if (id==="termera" || id==="asarlik-necropolis") {
      const button=document.createElement("button");
      button.type="button";
      button.textContent=ru?"План гробницы A и 6 ориентиров":"Tomb A plan and 6 landmarks";
      button.onclick=()=>openPlan(ru,true);
      box.append(button);
    }
    for(const [r,e,url] of resources[id]||[]) box.append(link(ru?r:e,url));
    if(box.childElementCount) body.querySelector(".popup-title").after(box);
    const img=body.querySelector("img.popup-img");
    const photo=ATLAS.images[id];
    if(photo) {
      const original=link((ru?"Фото · ":"Photo · ")+photo.caption[state.lang],photo.page);
      if(img) {
        img.alt=photo.caption[state.lang];
        img.addEventListener("error",()=>box.append(original),{once:true});
        const full=link("",photo.page);
        full.textContent="";
        img.replaceWith(full);
        full.append(img);
      } else box.append(original);
      if(!box.isConnected) body.querySelector(".popup-title").after(box);
    }
    const topic=articles[id], lang=topic==="Göltürkbükü"?"de":"en";
    const links=body.querySelector(".popup-links");
    const wiki=link((ru?"Википедия":"Wikipedia")+" · "+topic,"https://"+lang+".wikipedia.org/wiki/"+encodeURIComponent(topic.replaceAll(" ","_")));
    wiki.className="popup-link";
    links.prepend(wiki);
    if(trails[id] && !resources[id]?.some(row=>row[2]===trails[id])){
      const trail=link(ru?"Wikiloc · фото с маршрута":"Wikiloc · trail photos",trails[id]);
      trail.className="popup-link";
      links.prepend(trail);
    }
  }
  return {append,articles,resources,trails,features,openPlan,openAsar};
})();
