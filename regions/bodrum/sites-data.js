// Gazetteer references and approximate survey areas. Visitor entrances are not inferred.
"use strict";
const BODRUM_SITES = [
  {
    id: "termera", region: "bodrum", type: "fortress",
    name: { ru: "Термера · акрополь", en: "Termera · acropolis", tr: "Asarlık Kalesi" },
    nameAncient: "Τέρμερα · Termera",
    modernPlace: { ru: "Асарлык, полуостров Бодрум", en: "Asarlık, Bodrum Peninsula", tr: "Asarlık, Akyarlar" },
    coords: [37.003387, 27.298073], localizationCertain: false,
    periods: ["archaic", "classical", "late-antique"], mainPeriod: "classical",
    periodText: { ru: "Архаика и классика · цистерна использовалась и в поздней античности", en: "Archaic and Classical · cistern also used in Late Antiquity" },
    significance: 5, access: "unknown", preservation: "partial",
    highlight: { ru: "На вершине холма воду собирали в высеченной в скале цистерне.", en: "A rock-cut cistern collected water on the summit." },
    desc: {
      ru: "На холме Асарлык за линиями стен лежит площадка с цистерной. Её расширяли, пристраивая стены. Археологи нашли рядом архаическую керамику, а самой цистерной пользовались ещё в поздней античности. Эти находки помогают различить этапы жизни акрополя, хотя точную дату постройки пока установить нельзя.",
      en: "Beyond the walls on Asarlık hill, a cistern occupies the summit terrace. Added walls enlarged it. Archaeologists recorded Archaic pottery nearby and use of the cistern in Late Antiquity. These clues distinguish phases of activity without fixing the construction date."
    },
    accessNote: { ru: "Метка обозначает холм. Открытый вход не подтверждён.", en: "Hill reference only. Public entry is unconfirmed." },
    links: [{label: "ToposText", url: "https://topostext.org/place/370273UTer"}, {label:"Vici · 28650",url:"https://vici.org/vici/28650/"}],
    bibliography: [
      {type:"modern",ref:"Diler, Gümüş & Topaloğlu · AST 37/3, 2019, p. 369 · Termera (Asarkale)",url:"https://www.academia.edu/44777619"},
      {type:"modern",ref:"Paton · Excavations in Caria, 1887, p. 64",url:"https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/abs/excavations-in-caria/43F391D304D08D98D6CED9D3E8DB4C6F"},
      {type:"modern",ref:"Foss · Strobilos and Related Sites, 1988, n. 58",url:"https://www.cambridge.org/core/journals/anatolian-studies/article/abs/strobilos-and-related-sites/60FB758A65E30FECB275C7DBFC5B5BF5"},
      {type:"modern",ref:"Güner · Turgutreis Kasabası’nın Coğrafyası, 2013, p. 255",url:"https://www.bodrum.bel.tr/upload/basili_kaynaklar/1_Turgut_Reis_Turk_Denizcilik_Tarihi_Sempozyumu.pdf#page=255"}
    ],
    _libRef:"research/bodrum/termera.md", _verified:"2026-12-25", _confidence:"medium"
  },
  {
    id: "asarlik-necropolis", region:"bodrum", type:"necropolis",
    name:{ru:"Асарлык · некрополь", en:"Asarlık · necropolis", tr:"Asarlık Nekropolü"},
    modernPlace:{ru:"Склоны у Термеры", en:"Slopes around Termera", tr:"Termera Nekropolü"},
    coords:[37.00367,27.298429], localizationCertain:false,
    periods:["iron"], mainPeriod:"iron", periodText:{ru:"Ранние погребения с XII века до н. э.",en:"Early burials from the 12th century BCE"},
    significance:4, access:"unknown", preservation:"partial",
    highlight:{ru:"В некрополе изучили 70 погребальных сооружений. В части из них сохранилась 161 нетронутая погребальная яма.",en:"Researchers examined 70 funerary structures across the necropolis. Some of them contained a total of 161 undisturbed burial pits."},
    desc:{
      ru:"В одной каменной постройке могли находиться несколько погребений. У гробницы A коридор вёл в камеру, а на платформе O нашли урну. На западе археологи описали и погребения, и мастерские. Точка условно обозначает район находок. Положение отдельных гробниц по старым планам остаётся спорным.",
      en:"A single structure could contain several burials. A passage led into the chamber of Tomb A, while platform O held an urn. West of the hill, researchers documented both tombs and workshops. This marker represents the wider area. Individual tombs remain difficult to relocate from early plans."
    },
    accessNote:{ru:"Часть путей проходит по частным землям. Вход не проверен.",en:"Some tracks cross private land. Access is unverified."},
    links:[{label:"Bodrum Belediyesi",url:"https://www.bodrum.bel.tr/leleg_uygarligi.php?id=31"},{label:"Vici · 28651",url:"https://vici.org/vici/28651/"}],
    bibliography:[
      {type:"modern",ref:"Eryılmaz · Termera Nekropolisi, 2019, abstract",url:"https://tezara.org/theses/590113"},
      {type:"modern",ref:"Diler et al. · AST 31/2, 2014, pp. 421–422",url:"https://www.academia.edu/40305229"},
      {type:"modern",ref:"Carstens · 2011, pp. 484–486, fig. 4",url:"https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Halicarnassus-Carstens2011.pdf#page=5"},
      {type:"modern",ref:"Özer & Şimşek Özer · Asarlık Paton Tomb O, 2017",url:"https://dergipark.org.tr/en/pub/collan/article/919736"},
      {type:"modern",ref:"Diler · Early Iron Age Termera, 2019, n. 18",url:"https://www.academia.edu/42482721/EARLY_IRON_AGE_TERMERA_ASARLIK_"},
      {type:"modern",ref:"Mokrišová · 2023, figs. 5–7",url:"https://doi.org/10.1017/S0066154623000042"}
    ],
    _libRef:"research/bodrum/termera.md", _verified:"2026-12-25", _confidence:"medium"
  },
  {
    id:"geris-burgaztepe", region:"bodrum", type:"settlement",
    name:{ru:"Гериш · Бургаз-Тепе",en:"Geriş · Burgaz Tepe",tr:"Geriş Burgaztepe"},
    modernPlace:{ru:"Ялыкавак, Бодрум", en:"Yalıkavak, Bodrum", tr:"Yalıkavak Geriş Köyü"},
    coords:[37.089771,27.274820], localizationCertain:false,
    periods:["undated"], mainPeriod:"undated", periodText:{ru:"Датировка укреплений уточняется",en:"Fortification dates under review"},
    significance:3, access:"unknown", preservation:"partial",
    highlight:{ru:"На плане стена тянется на 250 метров. На земле первые разрывы уже через 15.",en:"A wall traced for 250 metres on the plan has gaps after just 15 on the ground."},
    desc:{ru:"Поселение занимало три холма — Тилки, Бургаз и Караин. На среднем стояла дозорная башня. У её террасы встречаются два разных способа кладки. Чтобы датировать перестройки, предстоит сопоставить планы разных лет.",en:"The settlement spread across Tilki, Burgaz and Karain hills. A watchtower stood on the central hill. Two kinds of masonry meet at its terrace. The building phases still need to be checked against earlier plans."},
    accessNote:{ru:"Сведения о свободном проходе отсутствуют.",en:"Public access is undocumented."},
    links:[{label:"Vici · 28654",url:"https://vici.org/vici/28654"}],
    bibliography:[{type:"modern",ref:"Diler & Gümüş · 2015-AST 33 / 1. C, pp. 154–155, 164 · Harita 2",url:"https://ukaas.ktb.gov.tr/TR-389974/arastirma-sonuclari-toplantisi.html"}],
    _libRef:"research/bodrum/geris-burgaztepe.md", _verified:"2026-12-25", _confidence:"medium"
  }
];

// Keep the source of each map position separate from the evidence for its history.
const BODRUM_REFS = {
  termeraTowers:["M. Çur · Amisos 10/19 · 2025 · pp. 304–305, fig. 1","https://dergipark.org.tr/en/download/article-file/4940595#page=4"],
  termeraPlan:["Diler, Gümüş & Eryılmaz · AST 30/1, pp. 255–258, 264 · Harita 2","https://ukaas.ktb.gov.tr/Eklenti/7328%2C30arastirma1.pdf#page=265"],
  aspatView:["Ş. Çakmak · Strobilos · 2","https://dergipark.org.tr/tr/download/article-file/152404#page=3"],
  islandPaint:["M. Andaloro · AST 15/1 · 185–186, figs. 8, 14","https://ukaas.ktb.gov.tr/TR-389974/arastirma-sonuclari-toplantisi.html"],
  holyWell:["M. İhtiyar · IJSI 13/2 · 2020","https://dergipark.org.tr/en/pub/ijsi/article/837739"],
  rock: ["Vici · Kaleyıkığı · 95295", "https://vici.org/vici/95295/"],
  presses: ["Diler · 2010, pp. 148–150, figs. 52–55", "https://www.academia.edu/19905926/Olive_Oil_and_Wine_Production_of_the_Halikarnassos_Peninsula_in_Karia"],
  dock: ["Dumankaya · 2015, pp. 40, 42, 46 · figs. 1–7", "https://dergipark.org.tr/tr/download/article-file/290444"],
  survey: ["Diler et al. · AST 37/3, pp. 368–370", "https://www.academia.edu/44777619"],
  geris: ["Diler & Gümüş · AST 33/1, pp. 154–155, 164", "https://ukaas.ktb.gov.tr/TR-389974/arastirma-sonuclari-toplantisi.html"],
  kudur: ["Küçük · 2001, abstract · Yalıkavak", "https://tezara.org/theses/107242"],
  walk: ["Bodrum Belediyesi · Küdür / Alacain", "https://www.bodrum.bel.tr/haber.php?id=10275"],
  basilica: ["Andaloro · 1997 Report, AST 16/1, p. 183, figs. 3–4", "https://ukaas.ktb.gov.tr/TR-389974/arastirma-sonuclari-toplantisi.html"],
  cave: ["Diler · AST 20/2, p. 12, fig. 1", "https://ukaas.ktb.gov.tr/Eklenti/130228%2C20arastirma2pdf.pdf"],
  tel: ["Diler et al. · AST 31/2, pp. 419–420", "https://www.academia.edu/40305229"],
  guner: ["Güner · 2013, Turgutreis, pp. 255–257", "https://www.bodrum.bel.tr/upload/basili_kaynaklar/1_Turgut_Reis_Turk_Denizcilik_Tarihi_Sempozyumu.pdf#page=255"],
  myndos: ["Bodrum Belediyesi · Myndos / Bozdağ", "https://www.bodrum.bel.tr/leleg_uygarligi.php?id=27"],
  foss: ["Foss · 1988, Strobilos, n. 58", "https://www.cambridge.org/core/journals/anatolian-studies/article/abs/strobilos-and-related-sites/60FB758A65E30FECB275C7DBFC5B5BF5"]
};
const BODRUM_AREAS = {
  south: {ru:"Термера",en:"Termera"},
  west: {ru:"Ялыкавак",en:"Yalıkavak"},
  north: {ru:"Гюндоган",en:"Gündoğan"}
};
for (const site of BODRUM_SITES) site.area = site.id === "geris-burgaztepe" ? "west" : "south";

function addBodrumSite(record) {
  const {id, area, type, coords, name, place, periods, score, dating, lead, story, position, refs} = record;
  const pair = ([ru,en]) => ({ru,en});
  const link = typeof position === "number" ? ["Vici · " + position, "https://vici.org/vici/" + position + "/"] : position;
  BODRUM_SITES.push({
    id, area, region:"bodrum", type, coords, periods, mainPeriod:periods[0],
    name:{...pair(name), tr:name[2]}, modernPlace:{...pair(place), tr:place[1]},
    localizationCertain:!!record.measured, significance:score, access:record.access || "unknown",
    periodText:pair(dating), highlight:pair(lead), desc:pair(story),
    accessNote:pair(record.note || ["Сведения о свободном проходе отсутствуют.", "Check current access before visiting."]),
    links:[{label:link[0],url:link[1]}],
    bibliography:refs.map(key=>({type:"modern", ref:BODRUM_REFS[key][0], url:BODRUM_REFS[key][1]})),
    precision:record.precision || (record.measured ? "paper" : "catalogue"),
    _libRef:record.dossier || "research/bodrum/peninsula.md", _verified:"2026-12-25",
    _confidence:record.measured ? "high" : "medium"
  });
}

addBodrumSite({
  id:"geris-press", area:"west", type:"press", coords:[37.0877,27.276159],
  name:["Маслодавильня Гериша","Geriş olive press","Geriş zeytinyağı işliği"], place:["Гериш, Ялыкавак","Geriş, Yalıkavak"],
  periods:["undated"], score:3, dating:["Дата установки не установлена","Installation date unknown"],
  lead:["Два каменных груза помогли распознать в скальной выемке маслодавильню.","Two stone weights helped identify the rock-cut installation as an olive press."],
  story:["У Гериша Дилер описал чашу для дробления оливок, площадку для отжима и два каменных груза. На рисунке 55 они показаны вместе. Точка из каталога Vici даёт ориентир, её совпадение с установкой на снимке ещё надо проверить.","At Geriş, Diler recorded a crushing basin, a press bed and two stone weights. Figure 55 shows the installation. The Vici marker is a reference point. Its match with the photographed press still needs checking."],
  position:28683, refs:["presses"]
});
addBodrumSite({
  id:"pasa-harbour",precision:"area", area:"west", type:"harbor", coords:[37.12868,27.260242],
  name:["Бухта Паша","Paşa harbour","Paşalimanı Koyu"],place:["Кюдюр, Ялыкавак","Küdür, Yalıkavak"],
  periods:["undated"], score:3, dating:["Античные террасы · дата пресса открыта","Ancient terraces · press undated"],
  lead:["От террас на склоне до места отжима у воды.","From hillside terraces to a press by the water."],
  story:["У берега исследователи нашли вырубленный в скале пресс и каменные грузы. Выше по склону идут сельскохозяйственные террасы. На рисунке 52 можно увидеть, как близко к гавани перерабатывали урожай.","Researchers recorded a rock-cut press and stone weights near the shore. Agricultural terraces climb the slope above them. Figure 52 shows how close processing took place to the harbour."],
  note:["Метка в акватории обозначает бухту целиком.","The offshore marker represents the whole bay."],
  position:["Paşalimanı · GPS","https://turkeymarinas.blogspot.com/2016/08/pasalimani-koyu-anchorage.html"],refs:["presses","kudur"]
});
addBodrumSite({
  id:"alacain", area:"west", type:"necropolis", coords:[37.127384,27.281321],
  name:["Скальные гробницы Аладжаина","Alacain rock tombs","Panormus Kaya Mezarları"], place:["Кюдюр, Ялыкавак","Küdür, Yalıkavak"],
  periods:["undated"], score:3, dating:["Датировка спорная","Dating uncertain"],
  lead:["Входы в скале обращены к морю и Красному острову.","The tombs face the sea and Kızıl Island."],
  story:["В турецком каталоге гробницы на склоне бухты проходят под именем Панормус. Повреждения мешают точно датировать их. Неподалёку археологи описали и следы хозяйственной жизни — террасы, фермы и прессы.","The Turkish heritage inventory lists these tombs above the bay as Panormus. Damage makes precise dating difficult. The surrounding landscape also preserves agricultural terraces, farms and presses."],
  note:["Муниципалитет проводил здесь экскурсию. Свободный вход не подтверждён.","The municipality led a guided walk here. Independent access is unconfirmed."],
  position:["Kültür Envanteri · 45326","https://kulturenvanteri.com/yer/panormus-kaya-mezarlari/"],refs:["walk","kudur"]
});
addBodrumSite({
  id:"koyunbaba-quarry",precision:"disputed",area:"west",type:"quarry",coords:[37.080567,27.251239],
  note:["По координатам из статьи. В каталоге Vici выработка отмечена на 1,2 км западнее.","The marker follows the paper. Vici places the quarry 1.2 km farther west."],
  name:["Каменоломня Коюнбаба","Koyunbaba quarry","Koyunbaba Taş Ocağı"],place:["Коюнбаба, Гюмюшлюк","Koyunbaba, Gümüşlük"],
  periods:["classical"],score:4,dating:["IV век до н. э. · использование камня","4th century BCE · use of stone"],
  lead:["Зелёный камень связывает эту выработку с Мавзолеем Галикарнаса.","Green stone connects this quarry to the Mausoleum at Halicarnassus."],
  story:["Вулканическую породу легко обрабатывать. Октая Думанкая интересовало, как тяжёлые блоки попадали на стройки полуострова. Сравните точку добычи с расположением причала у моря.","The volcanic stone was easy to shape. Oktay Dumankaya investigated how heavy blocks reached construction sites around the peninsula. Compare the quarry with the dock on the coast."],
  position:["Dumankaya · p. 40","https://dergipark.org.tr/tr/download/article-file/290444#page=1"],refs:["dock"]
});
addBodrumSite({
  id:"koyunbaba-dock",area:"west",type:"harbor",coords:[37.080942,27.25],measured:true,
  name:["Причал Коюнбаба","Koyunbaba dock","Koyunbaba Taş Ocağı İskelesi"],place:["Коюнбаба, Гюмюшлюк","Koyunbaba, Gümüşlük"],
  periods:["classical"],score:4,dating:["Вероятно, классическая эпоха","Probably Classical"],
  lead:["Швартовочные тумбы сохранились с двух сторон причала.","Mooring features survive on two sides of the dock."],
  story:["На причале размером 44 × 19 м исследователь описал отверстия для швартовки и каменные тумбы. Суда могли подходить с запада и юга. Датировку автор предложил по постройкам, где использован местный камень.","The 44 × 19 m dock has mooring holes and bollards. Vessels could approach from the west and south. The proposed date relies on buildings that used stone from the nearby quarry."],
  position:["Dumankaya · figs. 4–7","https://dergipark.org.tr/tr/download/article-file/290444#page=3"],refs:["dock"]
});
addBodrumSite({
  id:"bozdag",precision:"area",area:"west",type:"fortress",coords:[37.0347,27.2591],
  name:["Боздаг · укрепления","Bozdağ · fortifications","Bozdağ / Erenmezarlığı"],place:["Кадыкалеси","Kadıkalesi"],
  periods:["classical"],score:3,dating:["Классический период · атрибуция спорна","Classical · identification debated"],
  lead:["В укреплениях на гребне исследователи видят возможного предшественника Минда.","The ridge fort may have been a predecessor of Myndos."],
  story:["На гребне за Кадыкалеси археологи нашли укрепления и остатки жилищ. Бин и Кук предложили искать здесь Старый Минд. Справочники ставят метку на разных участках гребня, поэтому здесь показан только район.","Fortifications and traces of dwellings survive on the ridge behind Kadıkalesi. Bean and Cook proposed this as Old Myndos. Gazetteers mark different parts of the ridge, so this is an area reference."],
  position:["ToposText","https://topostext.org/place/370273UPal"],refs:["myndos","guner"]
});
addBodrumSite({
  id:"aspat",area:"south",type:"fortress",coords:[36.980556,27.316668],
  name:["Аспат · Стробилос","Aspat · Strobilos","Çıfıt Kalesi / Aspat Kalesi"],place:["Акьярлар","Akyarlar"],
  periods:["byzantine"],score:4,dating:["Византийская крепость и порт","Byzantine fortress and port"],
  lead:["Крепость над бухтой долго принимали за Термеру.","The fortress above the bay was once identified as Termera."],
  story:["С вершины видно побережье и подступы к гавани. Клайв Фосс разобрал старую версию и связал Термеру с другим укреплённым холмом, Асарлыком. Сравните положение двух крепостей на карте.","The summit commands the coast and the approach to the harbour. Clive Foss discussed the older identification and placed Termera on another fortified hill, Asarlık. Compare their positions on the map."],
  position:22189,refs:["foss","guner","aspatView"]
});
addBodrumSite({
  id:"gurece",area:"south",type:"fortress",coords:[37.0397,27.3178],
  name:["Гюредже · башня","Gürece · tower","Gürece Kaletepe / Telmissos"],place:["Гюредже, Ортакент","Gürece, Ortakent"],
  periods:["classical"],score:4,dating:["Башня · начало IV века до н. э.","Tower · early 4th century BCE"],
  lead:["На вершине башня, внизу следы отжима оливок.","A tower above, traces of olive pressing below."],
  story:["Холм предположительно связывают с карийским Телмессом. Башню и стены сложили из андезита. Датировку исследователи предложили по обработке угловых блоков. На нижнем западном склоне они нашли вырубленную в скале маслодавильню. Дата башни не определяет возраст пресса.","The hill has been tentatively identified with Carian Telmessos. The tower and walls were built of andesite. The team dated the tower by its dressed corner blocks. A rock-cut olive press survives lower on the western slope. The tower date does not date the press."],
  position:["ToposText","https://topostext.org/place/370273UTel"],refs:["tel"]
});
addBodrumSite({
  id:"peynircicegi",area:"north",type:"cave",coords:[37.113029,27.346527],
  name:["Пещера Пейнирчичеи","Peynirçiçeği cave","Peynirçiçeği Mağarası"],place:["Гюндоган","Gündoğan"],
  periods:["prehistoric"],score:4,dating:["Энеолит и бронзовый век · керамика","Chalcolithic and Bronze Age pottery"],
  lead:["Самые ранние следы на этой карте — фрагменты лепной посуды.","The earliest evidence on this map is handmade pottery."],
  story:["При обследовании пещеры археологи заметили черепки в осыпавшемся грунте. Они свидетельствуют о присутствии людей задолго до античных городов. Продолжительность обитания по таким находкам определить трудно.","Archaeologists found sherds in recently collapsed earth. They indicate a human presence long before the ancient cities. This material alone cannot establish how long people lived here."],
  note:["В отчёте отмечены обвалы. Вход в пещеру не предлагается.","The survey records collapses. No cave entry is suggested."],
  position:55788,refs:["cave"]
});
addBodrumSite({
  id:"madnasa",area:"north",type:"settlement",coords:[37.114521,27.36908],
  name:["Кале-Йыкыгы · поселение","Kaleyıkığı · settlement","Göltürkbükü Kaleyıkığı"],place:["Гёльтюркбюкю","Göltürkbükü"],
  periods:["archaic","classical"],score:4,dating:["Архаика и классика · находки","Archaic and Classical finds"],
  lead:["Жилые кварталы выдают камни для растирания и повседневная посуда.","Grinding stones and ordinary pottery give the houses away."],
  story:["На юго-западном склоне исследователи предположили жилую застройку за террасными стенами. В перемещённом грунте были и чернолаковые чаши V века до н. э. Маднаса — одно из предложенных древних названий этого поселения.","Finds behind the terrace walls suggest houses on the southwest slope. Disturbed soil also yielded fifth-century BCE black-glazed vessels. Madnasa is one proposed identification for this settlement."],
  position:28652,refs:["survey"]
});
addBodrumSite({
  id:"madnasa-rock-tombs",area:"north",type:"necropolis",coords:[37.114799,27.36738],
  name:["Гробницы Кале-Йыкыгы","Kaleyıkığı rock tombs","Göltürkbükü kaya mezarları"],place:["Гёльтюркбюкю","Göltürkbükü"],
  periods:["undated"],score:2,dating:["Без надёжной датировки","No secure date"],
  lead:["Рядом с поселением каталог отдельно отмечает скальные гробницы.","The catalogue marks rock tombs separately from the settlement."],
  story:["Это предварительная привязка по археологическому справочнику. В нём есть ссылка на обзор Бина и Кука, но для датировки самих гробниц нужно сверить его план и описания. Возраст керамики соседнего холма сюда не перенесён.","This is a preliminary gazetteer location. The catalogue cites Bean and Cook. Their plans and descriptions still need checking before the burials can be dated independently of the pottery on the nearby hill."],
  position:95295,refs:["rock"]
});
addBodrumSite({
  id:"kucuk-tavsan",area:"north",type:"sanctuary",coords:[37.165398,27.371107],
  name:["Церковь на Кючюк-Тавшан","Küçük Tavşan church","Küçük Tavşan Adası / Fener Adası"],place:["У берегов Тюркбюкю","Off Türkbükü"],
  periods:["late-antique","byzantine"],score:4,dating:["VI век · верхняя роспись не ранее конца XII века","6th century · latest painting from the late 12th century or later"],
  lead:["В одном углу церкви исследователи различили четыре слоя росписи.","One corner revealed four layers of painted plaster."],
  story:["На вершине острова стоит трёхнефная церковь. Между северной стеной центрального нефа и апсидой команда Марии Андалоро нанесла на схему четыре слоя расписанной штукатурки. На верхнем сохранился ангел Благовещения.","A three-aisled church crowns the island. Between the north wall of the central nave and the apse, Maria Andaloro’s team mapped four layers of painted plaster. An angel of the Annunciation survives on the latest layer."],
  note:["Остров. Высадка и доступ к церкви не проверены.","Island site. Landing and church access are unverified."],
  position:26525,refs:["basilica","islandPaint"]
});

// Harita 2 (AST 30/1, p. 264). Approximate sector centres only.
// Pixel readings, scale and hold-out checks are in research/bodrum/termera.md.
const TERMERA_SECTORS = [
  {id:"termera-bend", type:"wall", coords:[37.0038,27.2961],
    name:["Западный изгиб стены","West wall bend","Batı suru"],
    lead:["Здесь линия укреплений поворачивает к северу.","Here the circuit turns north."],
    story:["На плане это западный край укреплённого холма. Экспедиция описывает башню на повороте и участки кладки высотой от одного до двух с половиной метров. Метка охватывает изгиб стены. Место самой башни внутри участка ещё предстоит установить.","The survey records a tower at the turn and stretches of masonry one to two and a half metres high. The marker covers the western bend of the circuit. The tower’s footprint within it remains uncertain."]},
  {id:"termera-south", type:"wall", coords:[37.0030,27.2975],
    name:["Южная стена","South wall","Güney suru"],
    lead:["По нижнему краю холма проходила стена с одним из главных входов в город.","One of the main entrances opened through the lower wall on the south side of the hill."],
    story:["На плане сохранившиеся отрезки складываются в ломаную линию. К востоку от ворот стена поднималась к следующему поясу укреплений. Метка показывает участок стены, точное положение прохода по этому плану определить трудно.","Surviving stretches form a broken line on the plan. East of the gate the wall climbed to the next circuit. The marker shows the wall sector. The drawing does not locate the passage precisely."]},
  {id:"termera-upper", type:"wall", coords:[37.0038,27.2992],
    name:["Второй пояс укреплений","Second circuit","İkinci sur hattı"],
    lead:["Под вершиной стена служила ещё и опорой для террасы.","Below the summit a defensive wall also supported a terrace."],
    story:["К юго-востоку от внутренней крепости прослеживается ещё одна линия кладки. На террасе исследователи заметили фундаменты зданий. Во многих местах от самой стены сохранилось только основание.","A second line of masonry runs southeast of the inner fort. The survey recorded building foundations on the terrace. Only the base of the wall survives in many places."]},
  {id:"termera-near", type:"terrace", coords:[37.0027,27.2993],
    name:["Террасы у подножия","Foothill terraces","Asarlık tarım terasları"],
    lead:["Сразу за укреплениями видны первые ряды земледельческих террас на плане экспедиции.","The survey plan shows the first rows of farming terraces just outside the walls."],
    story:["На этом участке короткие линии идут веером у подножия холма. Археологи подписали их Tarım Terasları. На западном склоне у похожих стен могла быть другая задача — поддерживать площадки под здания.","Short lines fan out at the foot of the hill. The survey labels this group Tarım Terasları. Similar walls on the western slope may instead have supported building plots."]},
  {id:"termera-east", type:"terrace", coords:[37.0031,27.3029],
    name:["Восточные террасы","Eastern terraces","Doğu tarım terasları"],
    lead:["Дальше к востоку ряды террас меняют направление.","Farther east the rows of terraces change direction."],
    story:["На плане хорошо различимы группы почти параллельных стенок. В центре участка они идут поперёк склона короткими рядами. По форме стенок нельзя определить, что здесь выращивали.","The plan shows several groups of nearly parallel walls. Short rows cross the slope near the centre. Their shape alone cannot tell us which crops grew here."]},
  {id:"termera-ridge", type:"terrace", coords:[36.9964,27.3035],
    name:["Террасы южной гряды","Southern ridge terraces","Güney sırtı tarım terasları"],
    lead:["Вторая большая группа террас лежит по пути из Термеры к Аспату.","A second large group of terraces lies along the valley towards Aspat."],
    story:["По данным экспедиции, отдельные южные террасы достигают 100 м в длину. Восточнее показана усадьба с круглой оградой. Близость двух объектов сама по себе не доказывает, что ими пользовались одновременно.","Individual terraces on the southern slopes reach 100 m in length, according to the survey. A farmstead with a round enclosure lies to the east. Proximity alone cannot establish that both were in use at the same time."]},
  {id:"termera-farm", type:"building", coords:[36.9965,27.3064],
    name:["Усадьба с круглой оградой","Round enclosure farm","Çiftlik evi"],
    lead:["Крупное кольцо к востоку от террас подписано на плане как усадьба.","The large ring east of the terraces is labelled as a farmstead."],
    story:["В долине исследователи различали простые загоны из сухой кладки и дворы, к которым примыкали одна или две комнаты. На плане эта усадьба отмечена отдельно от второй, расположенной ближе к Аспату. Фото в отчёте показывает пример хозяйственной постройки в округе.","The survey distinguishes simple dry-stone pens from enclosures with one or two rooms attached. This farm is plotted separately from the second one closer to Aspat. The report photograph illustrates a farm structure in the district."]},
  {id:"termera-watch", type:"tower", coords:[36.9934,27.3094],
    name:["Две башни на пути к Аспату","Twin towers on the Aspat road","Termera kuleleri"],
    lead:["Дорога к морю проходила между двумя башнями. С гряды можно было наблюдать и за акрополем, и за Аспатом.","The road to the sea ran between two towers. The ridge offered views towards both the acropolis and Aspat."],
    story:["На ранней карте стоит одна подпись Kule. На детальном плане видны две отдельные постройки по сторонам дороги. У восточной башни северная стена сложена в два ряда и имеет толщину около 70 см. Мазлум Чур связывает башни с железным веком по сходству кладки с городскими стенами.","An early map has a single Kule label. The detailed plan shows two separate structures flanking the road. The east tower has a double-faced north wall about 70 cm thick. Mazlum Çur proposes an Iron Age date based on similarities with the city walls."]},
  {id:"termera-far", type:"building", coords:[36.9927,27.3107],
    name:["Южная усадьба","Southern farmstead","Güney çiftlik evi"],
    lead:["Вторая усадьба отмечена к юго-востоку от участка с башнями.","The second farmstead is marked southeast of the tower site."],
    story:["На плане ищите нижнюю из двух подписей Çiftlik Evi. По масштабной линейке от башни до усадьбы около 140 метров по прямой. Размеры помещений и время строительства по этой схеме определить нельзя.","Look for the lower of the two Çiftlik Evi labels. The scale bar puts the farm roughly 140 metres from the tower in a straight line. The drawing does not establish the room sizes or construction date."]},
  // Broad labels on the 2012 map. Keep only generalised sector centres.
  {id:"termera-sw",type:"necropolis",coords:[37.004,27.292],
    name:["Юго-западный некрополь","Southwest necropolis","Güneybatı Nekropol"],
    lead:["Группа к западу от акрополя отделена от южных участков некрополя.","A group west of the acropolis stands apart from the southern burial areas."],
    story:["В левом верхнем углу карты 2012 года ищите подпись Güneybatı Nekropol. Ниже неё видны ряды террас. Подпись относится ко всему участку. Она не позволяет установить, какая из гробниц описана в старых отчётах.","Look for Güneybatı Nekropol at the upper left of the 2012 map. Rows of terraces appear below the label. It covers the entire area and cannot identify individual tombs from earlier reports."]},
  {id:"termera-s",type:"necropolis",coords:[36.999,27.305],
    name:["Южный некрополь","Southern necropolis","Güney Nekropol"],
    lead:["Древняя дорога к Аспату проходила мимо погребальных платформ.","The ancient road to Aspat passed a series of burial platforms."],
    story:["В отчёте описаны каменные платформы вдоль долины. Их длинные стороны часто ориентированы с севера на юг. На более поздней карте участок между холмом и южными террасами подписан Güney Nekropol.","The survey records stone platforms along the valley, often with their long sides aligned north to south. The later map labels the area between the hill and the southern terraces Güney Nekropol."]},
  {id:"termera-se",type:"necropolis",coords:[37.000,27.313],
    name:["Юго-восточный некрополь","Southeast necropolis","Güneydoğu Nekropol"],
    lead:["К востоку от дороги на Аспат нанесена ещё одна группа погребений.","A separate burial area lies east of the road towards Aspat."],
    story:["На плане 2012 года подпись Güneydoğu Nekropol тянется вдоль соседней гряды. Сравните её с южным участком у дороги. Схема показывает, как далеко за укрепления выходил некрополь Асарлыка.","The 2012 map places Güneydoğu Nekropol along the neighbouring ridge. Compare it with the southern group beside the road to see how far the Asarlık burial grounds extended beyond the walls."]}
];
const TERMERA_HILL = ["termera","asarlik-necropolis","termera-bend","termera-south","termera-upper","termera-near"];
const TERMERA_PLAN = ["termera","asarlik-necropolis",...TERMERA_SECTORS.map(s=>s.id)];
const TERMERA_BURIALS=TERMERA_SECTORS.filter(s=>s.type==="necropolis").map(s=>s.id);
for (const site of TERMERA_SECTORS) {
  const burial=site.type==="necropolis", towers=site.type==="tower";
  addBodrumSite({...site,area:"south",precision:"area",periods:["undated"],
    place:["Термера · долина к Аспату","Termera · Aspat valley"],
    score:site.type==="terrace"?2:3,
    dating:burial?["Датировка участка не уточнена","Sector chronology unresolved"]:
      towers?["Железный век по оценке Чура, фаза не установлена","Iron Age proposed by Çur, phase uncertain"]:
      ["Время строительства не установлено","Construction date unknown"],
    note:burial?["Условный центр сектора. Границы не определены. Доступ не подтверждён.",
      "Generalised sector centre. Boundaries unknown. Public access unconfirmed."]:["По плану экспедиции, возможна ошибка в десятки метров и более. Доступ не подтверждён.",
      "Survey plan estimate. Positions may be off by tens of metres or more. Access unconfirmed."],
    position:burial?["Termera 2012 · Fig. 1",BODRUM_REFS.termeraTowers[1]]:["Harita 2 · AST 30/1",BODRUM_REFS.termeraPlan[1]],
    refs:towers||site.id==="termera-s"?["termeraTowers","termeraPlan"]:burial?["termeraTowers"]:["termeraPlan"],
    dossier:"research/bodrum/termera.md"});
}
