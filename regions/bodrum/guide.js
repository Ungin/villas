// Editorial resources for each location. References to a parent place are labelled by name.
"use strict";
const BODRUM_GUIDE = (() => {
  const articlePdf=(id,page)=>BODRUM_PUBLICATIONS.journalFiles.get(id)+"#page="+page;
  const tombO="https://dergipark.org.tr/en/pub/collan/article/919736";
  const caria="https://doi.org/10.1017/S0066154623000042";
  const diler = "https://www.academia.edu/42482721/EARLY_IRON_AGE_TERMERA_ASARLIK_";
  const carstens = "https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Halicarnassus-Carstens2011.pdf#page=";
  const wallSurvey = "https://www.academia.edu/40305146/BODRUM_YARIMADASI_LELEG_YERLE%C5%9E%C4%B0MLER%C4%B0_ADALAR_ASPAT_STROBILOS_K%C4%B0SSEB%C3%9CK%C3%9C_ANASTASIOUPOLIS_DAMLIBO%C4%9EAZ_HYDAI_SED%C4%B0R_ADASI_KEDREAI_Y%C3%9CZEY_ARA%C5%9ETIRMALARI_2011";
  const valleySurvey = "https://www.academia.edu/40305229/BODRUM_YARIMADASI_LELEG_YERLE%C5%9E%C4%B0MLER%C4%B0_ADALAR_ASPAT_STROBILOS_K%C4%B0SSEB%C3%9CK%C3%9C_ANASTASIOUPOLIS_DAMLIBO%C4%9EAZ_HYDAI_SED%C4%B0R_ADASI_KEDREAI_Y%C3%9CZEY_ARA%C5%9ETIRMALARI_2012";
  const gallery = "https://www.carianmonuments.com/tr/termera/";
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
    ...Object.fromEntries(TERMERA_SECTORS.map(s=>[s.id,"Termera"])),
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
  const astPage = page=>BODRUM_REFS.termeraPlan[1].split("#")[0]+"#page="+page;
  const areaPlan=["Карта экспедиции · с. 264, внизу","Survey map · bottom of p. 264",astPage(265)];
  const sectorsPlan=["Три сектора некрополя · план 2012 года, рис. 1","Three burial areas · 2012 map, fig. 1",BODRUM_REFS.termeraTowers[1]];
  const resources = {
    ...Object.fromEntries(TERMERA_SECTORS.map(s=>[s.id,s.type==="necropolis"?[sectorsPlan]:[areaPlan,
      s.type==="wall" ? ["Укрепления Асарлыка · фото 2","Asarlık fortifications · photo 2",astPage(267)] :
      s.type==="tower" ? ["Описание башни · с. 258","Tower description · p. 258",astPage(259)] :
        ["Хозяйственные постройки в округе · фото 5","Farm structures in the district · photo 5",astPage(269)]
    ] ])),
    aspat:[["Фото холма с запада · рис. 2","Hill from the west · fig. 2",BODRUM_REFS.aspatView[1]]],
    gurece:[["Фото с маршрута к башне","Photos on the trail to the tower",trails.gurece]],
    "madnasa-rock-tombs":[["Фото окрестностей Маднасы","Landscape photos around Madnasa",trails["madnasa-rock-tombs"]]],
    "pedasa-acropolis":[
      ["Окрестности Педасы · карта курганов и платформ, рис. 1","Pedasa hinterland · map of tumuli and platforms, fig. 1",articlePdf("https://dergipark.org.tr/tr/pub/tubaar/article/925515",4)],
      ["План укреплений · рис. 16","Acropolis plan · fig. 16",BODRUM_REFS.pedasa[1]],
      ["Башни и южные ворота · рис. 18","Towers and south gate · fig. 18",PEDASA_PDF+"#page=57"]],
    "pedasa-athena":[
      ["Фаянсовые вазы · рис. 1","Faience vases · fig. 1",articlePdf(BODRUM_REFS.pedasaAthena[1],7)],
      ["Сосуды и чаша · рис. 2","Vessels and bowl · fig. 2",articlePdf(BODRUM_REFS.pedasaAthena[1],9)],
      ["Сторожевое здание · рис. 19","Guardhouse · fig. 19",PEDASA_PDF+"#page=57"]],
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
    termera:[areaPlan,sectorsPlan,
      ["План акрополя · с. 528, рис. 8","Acropolis plan · p. 528, fig. 8",diler],
      ["Фото ворот · рис. 2","Gate photograph · fig. 2",carstens+4],
      ["Стены и ворота · фотографии","Walls and gate · photos",gallery],
      ["План местности и фото цистерны · Harita 2, Resim 1","Map and cistern photo · Harita 2, Resim 1",wallSurvey]
    ],
    "asarlik-necropolis":[areaPlan,sectorsPlan,
      ["Асарлык на карте · рис. 1–2","Asarlık on the map · figs. 1–2",articlePdf(tombO,3)],
      ["Платформы и находки из гробницы O · рис. 3–4","Platforms and finds from Tomb O · figs. 3–4",articlePdf(tombO,5)],
      ["Гробница A · план по Патону, рис. 5","Tomb A · plan after Paton, fig. 5",articlePdf(caria,9)],
      ["Круглая платформа · рис. 6","Circular platform · fig. 6",articlePdf(caria,10)],
      ["Прямоугольная платформа · рис. 7","Rectangular platform · fig. 7",articlePdf(caria,11)],
      ["Обмер Патона · план и разрез A","Paton · plan and section of A",carstens+5],
      ["Фото погребальной камеры · рис. 3","Chamber photograph · fig. 3",carstens+4],
      ["Фото камеры со скатным перекрытием · Т. Бильгин","Pitched-roof chamber · T. Bilgin","https://www.carianmonuments.com/wp-content/uploads/2026/07/Termera7_TB2026.jpg"],
      ["Фотографии некрополя · Carian Monuments","Necropolis photos · Carian Monuments",gallery],
      ["Чалылык · фото и чертёж 2","Çalılık · photo and drawing 2",valleySurvey]
    ],
    "geris-burgaztepe":[["План · AST 33/1, с. 164, Harita 2","Plan · AST 33/1, p. 164, Harita 2",BODRUM_REFS.geris[1]]],
    "geris-press":[["Фото установки · рис. 55","Oil press · fig. 55",BODRUM_REFS.presses[1]]],
    "pasa-harbour":[["Фото пресса у бухты · рис. 52","Photo of the press by the bay · fig. 52",BODRUM_REFS.presses[1]]],
    "koyunbaba-quarry":[["Фото каменоломни · рис. 3","Quarry photograph · fig. 3",dock+3]],
    "koyunbaba-dock":[["План и вид причала · рис. 1","Dock plan and view · fig. 1",dock+2],["Фото двух фасадов · рис. 4–5","Two faces of the dock · figs. 4–5",dock+4]],
    "kucuk-tavsan":[["Фото росписей · AST 16/1, с. 183, рис. 3–4","Painting photos · AST 16/1, p. 183, figs. 3–4",BODRUM_REFS.basilica[1]]]
  };
  resources["termera-watch"].unshift(["Карта, фото и план двух башен · рис. 1","Map, photo and plan of both towers · fig. 1",BODRUM_REFS.termeraTowers[1]]);
  resources["termera-s"].push(["Платформы и дорога · с. 257","Platforms and road · p. 257",astPage(258)]);
  resources["termera-ridge"].push(["Длина террас · с. 256","Terrace lengths · p. 256",astPage(257)]);
  // Deliberately relative descriptions. No coordinate is assigned from a caption or a bearing alone.
  const features = [
    ["Главные ворота","Main gate","Юго-западная стена и вид от входа.","Southwest wall and the view from the entrance.","Diler 2019 · 527–528 · fig. 6–7",diler],
    ["Скальная гробница","Rock-cut tomb","К северу от главных ворот, совсем рядом с ними.","Just north of the main gate.","Diler 2019 · 528 · fig. 9",diler],
    ["Южная терраса","Southern terrace","Укрепление на южной стороне акрополя.","Fortification on the south side of the acropolis.","Diler 2019 · 527 · fig. 5",diler],
    ["Цистерна","Cistern","На вершине, внутри укреплений. Размеры изнутри 19 × 6 м. Скальные борта дополнены кладкой, на стенах уцелели слои штукатурки.","Inside the summit walls. The tank measures 19 × 6 m internally. Masonry supplements the rock walls and layers of plaster survive.","AST 30/1 · 255 · Resim 1",wallSurvey],
    ["Камерная гробница","Chamber tomb","Верхняя часть западного склона акрополя.","High on the west slope of the acropolis.","Diler 2019 · 529 · fig. 10",diler],
    ["Круглая гробница","Round tomb","Урочище Чалылык, около 500 м к западу от акрополя. Вход обращён на северо-восток.","Çalılık, about 500 m west of the acropolis. The entrance faces northeast.","AST 31/2 · 421–422",valleySurvey]
  ];
  // Linked to stage 7. Neither the two hill features nor the four valley
  // records have surveyed coordinates in our data. Do not generate pins.
  const west = [
    ["west-bend","Башня у поворота стены","Tower at the bend",
      "Там, где западная стена поворачивает к северу, угол укрепляла башня. Отдельные отрезки стены уцелели на высоту от 1 до 2,5 м.",
      "A tower reinforced the corner where the west wall turns north. Sections of the wall survive to a height of 1 to 2.5 m.","AST 30/1 · 255–256",wallSurvey],
    ["west-terraces","Ступени западного склона","Terraces on the west slope",
      "Часть стен, вероятно, удерживала площадки под дома. На крутых участках сама крепостная стена служила опорой для террасы.",
      "Some walls likely supported building plots. On steep slopes the fortification itself also held back the terrace.","AST 30/1 · 255–256",wallSurvey],
    ["valley-platforms","Шесть погребальных платформ","Six burial platforms",
      "Среди олив сохранились каменные ряды и плиты. Остатки платформ имеют размеры от 6 до 8 м по одной стороне и от 8 до 10 м по другой. Число погребений по ним определить нельзя.",
      "Stone courses and cover slabs survive among the olive trees. The remains measure 6–8 m by 8–10 m. The number of individual burials is unknown.","AST 31/2 · 421–422",valleySurvey],
    ["valley-press","Маслодавильня в скале","Rock-cut oil press",
      "От площадки пресса уклон ведёт к первой чаше. Короткий канал соединяет её со второй. Ещё одна, более мелкая чаша вырублена отдельно с северной стороны.",
      "A sloping press bed leads to the first basin. A short channel joins it to the second. A shallower third basin lies separately to the north.","AST 31/2 · 422",valleySurvey],
    ["valley-room","Постройка из андезита","Andesite structure",
      "Блоки очерчивают прямоугольник 4,5 × 2,5 м. С северной стороны кладка продолжается примерно на 6,2 м к западу. Назначение постройки не установлено.",
      "Blocks form a 4.5 × 2.5 m rectangle. Masonry extends about 6.2 m west along the north side. The function remains uncertain.","AST 31/2 · 422",valleySurvey],
    ["valley-building","Здание с двумя помещениями","Two-room building",
      "На невысоком холме к северу от фермы видны два соседних помещения. Западная стена тянется на 15,6 м. Местами сохранилось три ряда кладки.",
      "Two adjoining rooms survive on a low hill north of a farm. The west wall is 15.6 m long. Up to three courses still stand.","AST 31/2 · 422",valleySurvey]
  ];
  function link(label,url) {
    const a=document.createElement("a");
    a.textContent=label+" ↗"; a.setAttribute("href",url); a.target="_blank"; a.rel="noopener noreferrer";
    return a;
  }
  function openPlan(ru,tab=0) {
    const dialog=document.createElement("dialog");
    dialog.className="bd-plans";
    dialog.setAttribute("aria-labelledby","bd-heading");
    const t=(r,e)=>ru?r:e;
    dialog.innerHTML=`
      <header><div><small>TERMERA · ASARLIK</small><h2 id="bd-heading">${t("Акрополь и некрополь","Acropolis and necropolis")}</h2></div>
      <button type="button" aria-label="${t("Закрыть","Close")}">×</button></header>
      <nav><button type="button">${t("Ориентиры","Landmarks")}</button><button type="button">${t("Гробница A","Tomb A")}</button><button type="button">${t("Запад и СЗ","West & NW")}</button></nav>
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
    const sector=document.createElement("section");
    sector.innerHTML=`<p>${t("Два ориентира на склоне и четыре записи из долины к Акчаалану. Известен сектор, точные координаты не установлены.","Two hillside features and four records from the valley towards Akçaalan. Only the sectors are known.")}</p>`;
    // 10 SVG units per metre. Only measured lengths are compared.
    sector.insertAdjacentHTML("beforeend",`
      <svg viewBox="0 0 340 152" role="img" aria-label="${t("Сравнение длин в метрах","Lengths in metres")}">
        <g font-size="12" fill="#382e21">
          <text x="14" y="20">${t("Цистерна внутри","Cistern interior")}</text>
          <text x="14" y="59">${t("Западная стена здания","West wall of the building")}</text>
          <text x="14" y="98">${t("Постройка из андезита","Andesite structure")}</text>
          <g font-weight="bold" text-anchor="end">
            <text x="324" y="20">${t("19 м","19 m")}</text>
            <text x="324" y="59">${t("15,6 м","15.6 m")}</text>
            <text x="324" y="98">${t("4,5 м","4.5 m")}</text>
          </g>
          <rect x="14" y="27" width="190" height="8" rx="2" fill="#245750"/>
          <rect x="14" y="66" width="156" height="8" rx="2" fill="#916331"/>
          <rect x="14" y="105" width="45" height="8" rx="2" fill="#916331"/>
          <path d="M14 126v6h50v-6m-25 2v4" stroke="#382e21" fill="none" stroke-width="1.5"/>
          <text x="72" y="136">${t("5 м","5 m")}</text>
        </g>
      </svg>
      <p>${t("Длины показаны в одном масштабе. Цистерна на вершине приведена для сравнения.","Lengths share one scale. The summit cistern is included for comparison.")}</p>`);
    sector.append(link(t("Обмер цистерны · с. 255","Cistern dimensions · p. 255"),wallSurvey));
    dialog.append(sector);
    for(const [id,r,e,dr,de,ref,url] of west) {
      if(id==="west-bend" || id==="valley-platforms") {
        const title=document.createElement("h3");
        title.textContent=id==="west-bend"?t("Западный склон","West slope"):t("Долина к северо-западу","Northwest valley");
        sector.append(title);
      }
      const item=document.createElement("details"), label=document.createElement("summary");
      label.textContent=t(r,e);
      item.open=id==="west-bend" || id==="valley-platforms";
      item.append(label,t(dr,de)," ",link(ref,url));
      sector.append(item);
    }
    const tabs=dialog.querySelectorAll("nav button");
    const show=index=>{
      [land,plan,sector].forEach((panel,i)=>panel.hidden=i!==index);
      tabs.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
      dialog.scrollTop=0;
    };
    tabs.forEach((b,i)=>b.onclick=()=>show(i));
    land.append(link(t("План акрополя · с. 528, рис. 8","Acropolis plan · p. 528, fig. 8"),diler));
    for(const [r,e,dr,de,ref,url] of features) {
      const row=document.createElement("article"), title=document.createElement("strong");
      title.textContent=t(r,e);
      row.append(title,t(dr,de)," ",link(ref,url));
      land.append(row);
    }
    plan.append(link(t("Оригинал · план и разрез","Original · plan and section"),carstens+5));
    show(Number(tab));
    dialog.querySelector("header button").onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    annotate(dialog,ru);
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
        annotate(panel,ru);
      };
      surface.append(b);
      return b;
    });
    buttons[0].click();
    dialog.querySelector("header button").onclick=()=>dialog.close();
    dialog.onclose=()=>dialog.remove();
    annotate(dialog,ru);
    document.body.append(dialog); dialog.showModal();
  }
  const {baseUrl,papers,sizeLabel,describe,rightsInfo,annotate}=BODRUM_PUBLICATIONS;
  function sitePdfs(site) {
    const files=new Map();
    const add=(url,row)=>{
      const key=baseUrl(url), meta=papers.get(key);
      if(!meta) return;
      if(!files.has(key)) files.set(key,{...meta,url:key,links:[]});
      if(row) files.get(key).links.push(row);
    };
    for(const row of resources[site.id]||[]) add(row[2],row);
    for(const ref of [...site.bibliography,...site.links]) add(ref.url);
    return [...files.values()].sort((a,b)=>a.bytes-b.bytes);
  }
  function appendPdfs(box,site,ru) {
    const files=sitePdfs(site);
    if(!files.length) return;
    const group=document.createElement("section");
    group.className="bd-papers";
    group.setAttribute("aria-label",ru?"Публикации в PDF":"PDF publications");
    for(const file of files) {
      const block=document.createElement("div"), title=document.createElement("strong");
      title.textContent=file.title;
      const label=(ru?"Скачать PDF":"Download PDF")+" · "+sizeLabel(file.bytes,ru);
      const a=link(label,file.url);
      a.className="bd-download";
      const info=describe(file.url,ru), rights=rightsInfo(file,ru);
      if(info.local) a.download="";
      const note=document.createElement("small");
      note.className="bd-file-origin";
      note.textContent=(ru?"Прямая ссылка":"Direct link")+" · "+info.origin+" · "+file.pages+(ru?" стр.":" pp.");
      a.setAttribute("aria-label",label+" · "+file.title+" · "+note.textContent);
      const terms=rights.url?link(rights.label,rights.url):document.createElement("small");
      if(!rights.url) terms.textContent=rights.label;
      terms.className="bd-rights";
      block.append(title,a,note,terms);
      group.append(block);
    }
    const hint=document.createElement("small");
    hint.textContent=ru?"Размер указан для всего PDF. Если он откроется в браузере, нажмите значок скачивания.":"Sizes cover the entire PDF. If it opens in your browser, use the viewer’s download icon.";
    group.append(hint);
    const library=document.createElement("a");
    library.href="bodrum-timeline.html?lang="+(ru?"ru":"en")+"&pdf=1&v=41#reading";
    library.className="bd-library-link";
    library.textContent=(ru?"Все PDF Бодрума":"All Bodrum PDFs")+" · "+papers.size+" ↗";
    library.target="_blank"; library.rel="noopener noreferrer";
    group.append(library);
    box.append(group);
  }
  function towerDiagram(ru) {
    const figure=document.createElement("figure");
    figure.className="bd-towers";
    const t=(r,e)=>ru?r:e;
    figure.innerHTML=`<svg viewBox="0 0 310 153" role="img" aria-label="${t("Две башни по сторонам дороги, север вверху","Two towers on opposite sides of a road, north up")}">
      <path d="M-4 1L210 112 322 154" fill="none" stroke="#d8be8e" stroke-width="19"/>
      <path d="M-4 1L210 112 322 154" stroke="#947141" fill="none" stroke-width="1.4" stroke-dasharray="6 4"/>
      <g stroke="#57412e" stroke-width="5" fill="#e2c18d">
        <rect x="72" y="73" width="55" height="45" transform="rotate(31 99 95)"/>
        <rect x="158" y="21" width="68" height="43" transform="rotate(31 192 42)"/>
      </g>
      <path stroke="#67492b" stroke-width="1.5" d="M286 44V16l-4 7m4-7l4 7"/>
      <g fill="#382815" font-family="system-ui,sans-serif" font-size="12" font-weight="600">
        <text x="281" y="58">${t("С","N")}</text>
        <text x="230" y="23" text-anchor="middle">${t("Восточная","Eastern")}</text>
        <text x="54" y="142">${t("Западная","Western")}</text>
        <text x="133" y="68" transform="rotate(27 133 68)" text-anchor="middle">${t("дорога","road")}</text>
      </g></svg>`;
    const cap=document.createElement("figcaption");
    cap.textContent=t("По рис. 1 у Чура. Схема без масштаба. Обе башни показаны одной меткой.","After Çur, fig. 1. Not to scale. One marker covers both towers.");
    figure.append(cap);
    return figure;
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
      button.textContent=ru?"Ориентиры и план гробницы A":"Landmarks and Tomb A plan";
      button.onclick=()=>openPlan(ru,id==="asarlik-necropolis"?1:0);
      const sector=document.createElement("button");
      sector.type="button";
      sector.textContent=ru?"Западный склон и долина":"West slope and valley";
      sector.onclick=()=>openPlan(ru,2);
      box.append(button,sector);
    }
    if(id==="termera-watch") box.append(towerDiagram(ru));
    const sources=document.createElement("div");
    sources.className="bd-resources bd-sources";
    appendPdfs(sources,site,ru);
    for(const [r,e,url] of resources[id]||[]) {
      box.append(link(ru?r:e,url));
    }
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
    // Keep the native popup and its close button. Only the current section scrolls.
    const title=body.querySelector(".popup-title");
    title.textContent=site.name[ru?"ru":"en"];
    const bar=document.createElement("div"), about=document.createElement("div");
    bar.className="bd-sections";
    bar.setAttribute("role","group");
    bar.setAttribute("aria-label",ru?"Разделы карточки":"Site information");
    const move=(dest,selectors)=>{
      for(const selector of selectors) {
        const el=body.querySelector(selector);
        if(el) dest.append(el);
      }
    };
    move(about,[".popup-period",".popup-eras",".popup-viewnote",".popup-desc",".popup-acc",".popup-loc",
      ".popup-anc",".popup-metro",".popup-metrics",".popup-badges",".bd-detail",".bd-related"]);
    const figure=body.querySelector(".popup-carousel,.popup-fig");
    if(figure) box.prepend(figure);
    move(sources,[".popup-bib",".popup-links"]);
    body.replaceChildren(title,bar);
    function section(label,panel) {
      if(!panel.childElementCount) return;
      const button=document.createElement("button");
      button.type="button";
      button.textContent=label;
      panel.classList.add("bd-section");
      panel.setAttribute("aria-label",label);
      panel.setAttribute("role","region");
      panel.tabIndex=0;
      panel.hidden=bar.childElementCount>0;
      button.setAttribute("aria-pressed",String(!panel.hidden));
      button.onclick=()=>{
        for(const other of bar.children) other.setAttribute("aria-pressed",String(other===button));
        for(const other of body.querySelectorAll(".bd-section")) other.hidden=other!==panel;
      };
      bar.append(button);
      body.append(panel);
    }
    section(ru?"О месте":"Overview",about);
    section(ru?"Планы и фото":"Plans & photos",box);
    const total=sources.querySelectorAll(".bd-download").length;
    section((ru?"Источники":"Sources")+(total?" · "+total+" PDF":""),sources);
    annotate(body,ru);
  }
  return {append,sitePdfs,papers,sizeLabel,articles,resources,trails,features,west,gallery,openPlan,openAsar};
})();
