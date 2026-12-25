"use strict";
// Stable publication URLs. The fragments below refer to PDF pages rather than printed pagination.
const MYNDOS_PDF = {
  survey:"https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2004_myndos_yuzey_arastirmasi_23_arastirma_sonuclari_toplantisi_1cilt.pdf",
  apse:"https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2005_yili_myndos_kazisi_28_kazi_sonuclari_toplantisi_1cilt.pdf",
  island:"https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2009_myndos_kazilari_32_kazi_1.pdf",
  mosaic:"https://dergipark.org.tr/tr/download/article-file/294122",
  ports:"https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Myndos-Sahin2014b.pdf"
};
Object.assign(BODRUM_REFS,{
  myndosSurvey:["M. Şahin · AST 23/1 · 174–180",MYNDOS_PDF.survey+"#page=14"],
  apse:["M. Şahin · KST 28/1 · 563–567",MYNDOS_PDF.apse+"#page=15"],
  island:["M. Şahin et al. · KST 32/1 · 154–168",MYNDOS_PDF.island+"#page=20"],
  ramp:["M. Şahin et al. · KST 33/1 · 342–343","https://arkeoloji.uludag.edu.tr/documents/mustafa/KST-AST%20pdf/2010%20Y%C4%B1l%C4%B1%20Myndos%20Kaz%C4%B1s%C4%B1%20-33.%20Kaz%C4%B1%20Sonu%C3%A7lar%C4%B1%20Toplant%C4%B1s%C4%B1%20-1.cilt.pdf#page=10"],
  mosaic:["D. Şahin & Y. S. Şener · JMR 8 · 141–166",MYNDOS_PDF.mosaic],
  ports:["M. Şahin · TINA 1 · 64–69 · figs. 1–6",MYNDOS_PDF.ports],
  east:["S. Gündüz · 2008 · Myndos Limanı","https://tezara.org/theses/231169"],
  spring:["M. İhtiyar · 2016 · Myndos Ayazması","https://avesis.uludag.edu.tr/yonetilen-tez/a3df785b-4ce9-405e-8a73-27da81e48a83/myndos-ayazmasi"],
  graves:["S. Gündüz & G. Kırlı Özer · 2019 · 106–114 · fig. 3","https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/nekropolkitap.pdf"],
  islandAccess:["Kültür Envanteri · Asar Adası · 490422","https://kulturenvanteri.com/yer/asar-adasi-myndos/"]
});
BODRUM_AREAS.myndos={ru:"Минд",en:"Myndos"};

function addMyndos(data) {
  addBodrumSite({area:"myndos",place:["Гюмюшлюк, Минд","Gümüşlük, Myndos"],...data,
    dossier:"research/bodrum/myndos.md"});
}

addMyndos({
  id:"myndos",type:"city",coords:[37.058,27.2347],precision:"area",
  name:["Минд · древний город","Myndos · ancient city","Myndos Antik Kenti / Myndus"],
  periods:["classical","hellenistic","roman","late-antique","byzantine"],score:5,
  dating:["Стены IV века до н. э. · порт и поздние кварталы","4th-century BCE walls · harbour and later quarters"],
  lead:["С холмов Минда были видны сразу две гавани.","From the hills of Myndos both harbours were in view."],
  story:["На акрополе к башне примыкали два помещения. Следы водостойкой штукатурки подсказали археологам, что здесь хранили воду. На общем плане города найдите акрополь под номером 8, а ниже на странице — чертёж цистерны. У берега стены продолжались по мелководью к острову Асар.","Two rooms adjoined a tower on the acropolis. Waterproof plaster suggests they stored water. Find the acropolis at number 8 on the city plan and the cistern drawing below it. At the shore, walls continued across the shallows towards Asar Island."],
  note:["Метка обозначает город в целом.","The marker represents the city as a whole."],
  position:["ToposText · Myndos","https://topostext.org/place/371272UMyn"],refs:["myndosSurvey","ports","mosaic"]
});
addMyndos({
  id:"myndos-asar",type:"sanctuary",coords:[37.0529,27.2332],precision:"area",access:"closed",
  name:["Минд · остров Асар","Myndos · Asar Island","Asar Adası / Tavşan Adası"],
  periods:["late-antique","byzantine"],score:5,
  dating:["Мозаика V–VI веков · средневековые укрепления","5th–6th-century mosaic · medieval defences"],
  lead:["Под средневековыми стенами на вершине сохранился мозаичный пол церкви.","A church mosaic survived beneath medieval defences on the summit."],
  story:["Археологи начали с раскопа у башни. Под ней обнаружили следы более ранней базилики. Большая часть уцелевшей геометрической мозаики лежала в центральном нефе. Обломки пола северного нефа нашли ниже по склону. С террасы наверх вела мощёная дорога шириной около трёх метров.","Excavations by the tower revealed an earlier basilica. Most surviving geometric mosaic lay in the central nave. Pieces from the north aisle were found farther down the slope. A paved ramp about three metres wide climbed from the terrace."],
  note:["По данным Kültür Envanteri, выход на остров запрещён. Осмотр с берега.","Kültür Envanteri lists the island as closed. View it from the mainland."],
  position:["Tavşan Adası · TurPravda","https://www.turpravda.org/places/tr/bodrum/Krolichij_ostrov-s48/"],refs:["island","ramp","mosaic","islandAccess"]
});
addMyndos({
  id:"myndos-east",type:"harbor",coords:[37.0566,27.2333],precision:"area",
  name:["Минд · Восточная гавань","Myndos · East Harbour","Doğu Limanı / İç Liman"],
  periods:["classical","late-antique"],score:4,
  dating:["Античная гавань · позднеантичная застройка","Ancient port · Late Antique waterfront"],
  lead:["Вход в бухту сужают мыс Коджадаг и остров Асар.","Kocadağ and Asar Island narrow the entrance to the bay."],
  story:["За входом начиналась защищённая акватория. Исследователи определили назначение мола у входа и выделили под водой ещё одно сооружение, которое могло служить пристанью. На аэрофотографии в статье Шахина внутренняя гавань обозначена цифрой 5.","Inside the entrance lay sheltered water. Researchers identified a mole at the entrance and a second submerged structure that may have served as a pier. In Şahin’s annotated aerial photograph the inner harbour is number 5."],
  note:["Точка в акватории показывает бухту.","The offshore pin indicates the bay."],
  position:["LeeHarbor · Gümüşlük","https://leeharbor.com/en/koylar/gumusluk-antik-liman"],refs:["east","ports"]
});
addMyndos({
  id:"myndos-spring",type:"spring",coords:[37.057777,27.232958],
  name:["Минд · колодец у гавани","Myndos · harbour well","Myndos Ayazması / Hagiasma"],
  periods:["late-antique"],score:4,
  dating:["Мозаики конца V – начала VI века","Mosaics of the late 5th to early 6th century"],
  lead:["За залом с мозаиками обнаружили колодец.","A well lay behind a room with mosaic paving."],
  story:["Среди находок были мраморные плиты с крестами. Вместе с планировкой помещений они дали основание предположить, что сюда приходили за святой водой. Дату мозаик уточнили по сходству орнаментов с полами Коса, Торбы и Сард.","Marble slabs bearing crosses and the layout led researchers to suggest people came here for holy water. The date of the mosaics rests on comparisons with patterns from Kos, Torba and Sardis."],
  position:25914,refs:["holyWell","spring","east","apse"]
});
addMyndos({
  id:"myndos-west",type:"harbor",coords:[37.059982,27.22934],precision:"area",
  name:["Минд · Западная гавань","Myndos · West Harbour","Batı Limanı / Dış Liman"],
  periods:["roman"],score:4,dating:["Предположительно римская эпоха","Probably Roman"],
  lead:["Волнолом длиной почти 77 метров целиком скрылся под водой.","An entire breakwater almost 77 metres long lies underwater."],
  story:["В 2012 году подводная разведка к северо-западу от Коджадага обнаружила дугу из наваленных камней. На ней различили два скопления обломков судов. Среди находок были египетские амфоры и сосуды типа Dressel 2–4. Возраст керамики даёт широкий интервал для торговли в этой бухте.","In 2012 a survey northwest of Kocadağ identified an arc of rubble stone and the remains of two wrecks. Finds included Egyptian amphorae and Dressel 2–4 vessels. The pottery gives a broad time span for trade in this bay."],
  note:["Метка обозначает район гавани. Остатки волнолома находятся под водой.","The marker indicates the harbour area. The breakwater is submerged."],
  position:60300,refs:["ports"]
});
for (const [suffix,coords,position] of [["I",[37.061283,27.230289],78275],["II",[37.061272,27.230127],78276]]) {
  addMyndos({
    id:"myndos-wreck-"+suffix.toLowerCase(),type:"wreck",coords,position,precision:"catalogue",access:"submerged",
    name:["Минд · кораблекрушение "+suffix,"Myndos · wreck "+suffix,"Myndos Batı Limanı batığı "+suffix],
    periods:["roman"],score:3,dating:["Римская эпоха по каталогу · дата гибели неизвестна","Roman in the catalogue · sinking date unknown"],
    lead:suffix==="I"
      ? ["На подводном волноломе различили следы двух судов.","Two vessels left traces on the submerged breakwater."]
      : ["Часть груза сохранилась в виде черепков между камнями.","Fragments of pottery survive between the stones."],
    story:["В отчёте одно скопление находится у оконечности волнолома, другое — ближе к берегу. Сохранились лишь фрагменты. Номера I и II взяты из каталога Vici. Соотнести каждый номер с описанным участком по тексту отчёта нельзя.","The survey records one concentration at the end of the breakwater and another nearer the shore. Only fragments survive. The numbers I and II come from Vici. The report does not assign a number to either position."],
    note:["Справочная точка подводного объекта. Для навигации непригодна.","Catalogue reference for a submerged site. Unsuitable for navigation."],
    refs:["ports"]
  });
}
addMyndos({
  id:"myndos-apse",type:"building",coords:[37.060539,27.234739],
  name:["Минд · здание с апсидой","Myndos · apsidal building","Myndos Hamamı / Apsisli Yapı"],
  periods:["roman"],score:3,dating:["Возможные термы римской эпохи","Possible Roman baths"],
  lead:["Полукруглая ниша шириной 7,4 метра сохранила следы мраморной облицовки.","A 7.4-metre-wide apse retains traces of marble facing."],
  story:["В 2005 году археологи начали раскоп с полукруглой части здания. Там обнаружили раствор для гидроизоляции и следы облицовки. В сочетании со сводом и небольшими окнами это позволило предположить, что здесь было горячее помещение терм.","The 2005 team began digging inside the apse. Waterproof mortar and traces of marble lining, together with a vaulted roof and small windows, suggest this may have been a heated bathing room."],
  position:25918,refs:["apse","myndosSurvey","mosaic"]
});
addMyndos({
  id:"myndos-church",type:"sanctuary",coords:[37.060539,27.231489],precision:"catalogue",
  name:["Минд · церковь у Западной гавани","Myndos · West Harbour church","Batı Limanı kilisesi"],
  periods:["undated"],score:3,dating:["Церковь с мозаичным полом","Church with mosaic pavement"],
  lead:["На равнине у гавани мозаика сохранилась на своём первоначальном месте.","On the harbour plain a mosaic survived where it was laid."],
  story:["В 2004 году сотрудники Бодрумского музея подводной археологии исследовали церковь на южном краю равнины. На острове Асар археологи изучали другую базилику. Каталог даёт примерную привязку материковых руин.","In 2004 the Bodrum Museum of Underwater Archaeology investigated a church at the southern end of the plain. The basilica on Asar Island is a separate structure. The catalogue gives an approximate location for the mainland ruins."],
  position:25910,refs:["myndosSurvey","mosaic"]
});
addMyndos({
  id:"myndos-north",type:"necropolis",coords:[37.077229,27.248093],precision:"area",
  name:["Минд · Северный некрополь","Myndos · North Necropolis","Myndos Kuzey Nekropolü"],
  periods:["prehistoric"],score:3,dating:["Бронзовый век · часть погребений","Bronze Age · selected burials"],
  lead:["Часть могил относится ещё к бронзовому веку.","Some burials date back to the Bronze Age."],
  story:["При спасательных раскопках сотрудники музея обнаружили захоронения бронзового века в северном и южном некрополях. Погребения разных эпох окружали Минд за линией стен. На карте показан северный участок в целом.","Museum rescue excavations revealed Bronze Age burials in both northern and southern cemeteries. Burials from different periods surrounded Myndos outside the walls. This pin represents the northern area as a whole."],
  position:25912,refs:["graves"]
});

// A relationship is not a recommended walking route.
const BODRUM_CONNECTIONS = [
  ["termera","asarlik-necropolis"],
  ["koyunbaba-dock","koyunbaba-quarry"],
  ["madnasa","madnasa-rock-tombs"],
  ["geris-press","geris-burgaztepe"],
  ["myndos","myndos-east"], ["myndos","myndos-west"], ["myndos","myndos-north"],
  ["myndos-east","myndos-asar"], ["myndos-east","myndos-spring"],
  ["myndos-east","myndos-west"], ["myndos-west","myndos-church"],
  ["myndos-west","myndos-wreck-i"], ["myndos-west","myndos-wreck-ii"],
  ["myndos-wreck-i","myndos-wreck-ii"], ["myndos-church","myndos-apse"],
  ["myndos-church","myndos-asar"], ["myndos-apse","myndos"]
];
