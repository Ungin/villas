"use strict";
const PEDASA_PDF = "https://dergipark.org.tr/tr/download/article-file/2151220";
const HAL_REPORT = "https://www.sdu.dk/-/media/images/om_sdu/institutter/iks/forskning/forskningsprojekter/halikarnassos/annual-reports/report-turkish-danish-archaeological-project-bodrum-2023.pdf";
const HAL_PROJECT = "https://www.sdu.dk/en/om-sdu/institutter-centre/iks/forskning/forskningsprojekter/halikarnassos/plan";
Object.assign(BODRUM_REFS,{
  pedasa:["A. Diler et al. · bitig 2021 · 182–267",PEDASA_PDF+"#page=56"],
  pedasa2016:["Pedasa 2016 · ANMED 15","https://akmedmedia.ku.edu.tr/ANMED/ANMED_15.pdf#page=96"],
  pedasa2018:["Ş. Gümüş · Pedasa 2018 · KST 41/1 · 39–41","https://kazilar.com/bildiriler/3094"],
  pedasaCity:["Bodrum Belediyesi · Pedasa","https://www.bodrum.bel.tr/leleg_uygarligi.php?id=28"],
  pedasaAthena:["H. Bulut · TÜBA-AR 22 · 2018","https://dergipark.org.tr/tr/pub/tubaar/article/925540"],
  pedasaTombs:["Ş. Gümüş · 2013 · Pedasa Leleg Tümülüsleri","https://thesis.rawdatalibrary.net/en/thesis/pedasa-leleg-tumulusleri"],
  pedasaWest:["A. Diler et al. · 2021 · 248 · 37–38",PEDASA_PDF+"#page=67"],
  charidemos:["SDU · House of Charidemos · 4–6",HAL_PROJECT+"/charidemos"],
  zephyrion:["SDU · Late Antique Mosaic on Zephyrion · 3–5",HAL_PROJECT+"/zephyrion"],
  halPlan:["SDU · Plan of Halikarnassos",HAL_PROJECT],
  halReport:["Turkish-Danish project · 2023 · fig. 1",HAL_REPORT+"#page=3"],
  halWall:["P. Pedersen · City Wall",HAL_PROJECT+"/city-wall"],
  halMaus:["SDU · The Maussolleion","https://www.sdu.dk/en/om-sdu/institutter-centre/iks/forskning/forskningsprojekter/halikarnassos/halikarnassos-gl/sites_and_places/mausolleion"],
  halNec:["SDU · Western Necropolis",HAL_PROJECT+"/wnecropolis"],
  halSal:["SDU · Salmakis Fountain",HAL_PROJECT+"/salmakis-fountain"],
  halApollo:["SDU · Sanctuary of Apollo",HAL_PROJECT+"/apollo"],
  halPalace:["SDU · Palace of Maussollos",HAL_PROJECT+"/palacemaussollos"],
  halTheatre:["Kültür ve Turizm Bakanlığı · Bodrum Antik Tiyatrosu","https://kvmgm.ktb.gov.tr/Eklenti/91086%2Cmugla-bodrum-antik-tiyatrosupdf.pdf?0=#page=2"]
});
Object.assign(BODRUM_AREAS,{
  pedasa:{ru:"Педаса",en:"Pedasa"}, hal:{ru:"Галикарнас",en:"Halicarnassus"}
});
function addPedasa(record) {
  addBodrumSite({area:"pedasa",place:["Конаджык, Педаса","Konacık, Pedasa"],
    dossier:"research/bodrum/pedasa.md",...record});
}
addPedasa({
  id:"pedasa-acropolis",type:"fortress",coords:[37.06813,27.422609],position:25546,score:5,
  name:["Акрополь Педасы","Pedasa acropolis","Pedasa Akropolü"],
  periods:["iron","byzantine"],dating:["Ранний железный век и византийский период, вплоть до XII века","Early Iron Age and Byzantine occupation into the 12th century"],
  lead:["Вокруг вершины Гёкчелер идут два пояса стен. Башни усиливали внутреннюю линию.","Two circuits enclosed Gökçeler hill. Towers reinforced the inner defences."],
  story:["На плане найдите южные ворота. На снимке 18b видно, как дорога подходит к ним между бастионом и пятой башней. На внутреннем укреплении сохранился отдельный византийский проход. Даты заселения холма не определяют возраст каждого ряда кладки.","Find the southern gate on the plan. Figure 18b shows the approach beside the bastion and tower 5. The inner defences also preserve a Byzantine passage. Occupation dates for the hill cannot date individual courses of stonework."],
  refs:["pedasa","pedasaCity","pedasa2016"]
});
addPedasa({
  id:"pedasa-athena",type:"temple",coords:[37.066193,27.418606],position:25547,score:5,
  name:["Святилище Афины","Sanctuary of Athena","Pedasa Athena Kutsal Alanı"],
  periods:["archaic"],dating:["VII–VI века до н. э. · привозные дары","7th–6th centuries BC · imported offerings"],
  lead:["Маленькие фаянсовые предметы в святилище связывают горную Педасу с заморскими мастерскими.","Small faience objects link the hill settlement to workshops overseas."],
  story:["Посвящения помогли археологам установить имя богини. В числе даров Афине нашли изделия из фаянса. Хюлья Булут датирует эту группу архаической эпохой. Отдельно на плане показано сторожевое здание у святилища.","Dedications helped identify the goddess worshipped here. Hülya Bulut dates the imported faience among Athena’s offerings to the Archaic period. The excavation report also illustrates a guardhouse beside the precinct."],
  refs:["pedasaAthena","pedasa2016","pedasa"]
});
addPedasa({
  id:"pedasa-t1",type:"tomb",coords:[37.068317,27.421373],position:77398,score:4,
  name:["Западный курган T1","West Acropolis tumulus T1","Akropol Batı Tümülüsü T1"],
  periods:["undated"],dating:["Раскопки 2010 года · дата сооружения не уточнена","Excavated in 2010 · construction undated here"],
  lead:["На плане камеры можно увидеть, где лежали керамика, бронза и фрагменты костей.","A chamber plan plots pottery, bronze and bone fragments separately."],
  story:["Курган находится западнее акрополя. В публикации раскопок разные значки на рисунке 37 показывают распределение находок внутри одной камеры. Соседняя иллюстрация относится уже к другому кургану, T79.","West of the acropolis, the excavators mapped individual finds within one burial chamber. Compare the symbols in figure 37 with the photograph beside it. The latter shows a different tomb, T79."],
  refs:["pedasaWest","pedasaTombs"]
});
addPedasa({
  id:"pedasa-t79",type:"tomb",coords:[37.067478,27.408739],position:77400,score:5,
  name:["Курган воина T79","Warrior tumulus T79","Savaşçı Tümülüsü T79"],
  periods:["iron"],dating:["XII–XI и X–IX века до н. э. · предварительная датировка","12th–11th and 10th–9th centuries BC · preliminary"],
  lead:["В одной камере зафиксированы два разных обряда. Сначала здесь оставили урну с прахом, позднее похоронили человека в согнутой позе.","One chamber held two burial rites. A cremation in an urn came first, followed by a burial in a flexed position."],
  story:["Круг каменной ограды достигал семи метров в диаметре. К камере вёл коридор длиной 3,6 метра. Археологи связали бронзовую фибулу с ранним погребением, а четырнадцать наконечников стрел с поздним.","A stone ring seven metres across surrounded the chamber, reached through a 3.6 m passage. The excavators associated a bronze brooch with the earlier burial and fourteen arrowheads with the later one."],
  refs:["pedasa2018","pedasaWest"]
});
addPedasa({
  id:"pedasa-t46",type:"building",coords:[37.063896,27.418547],position:77399,score:4,
  name:["Жилая постройка T46","Dwelling T46","Sivriçamtepe Konut Yapısı T46"],
  periods:["iron"],dating:["IX–VIII века до н. э. · фибулы с пола","9th–8th centuries BC · brooches from the floor"],
  lead:["В каталоге Vici под этим номером записан курган. После расчистки археологи распознали жилую комнату.","Vici lists a tumulus here. Clearance revealed what the excavators identified as a domestic room."],
  story:["На Сивричамтепе открыли комнату размером 3,05 × 4,17 метра. Между плитами пола лежали три целые дуговидные застёжки. Именно их форма даёт датировку. Привязка взята из старой каталожной записи T46.","The 3.05 × 4.17 m room at Sivriçamtepe held three intact bow brooches between its paving stones. Their shape provides the date. The marker follows the earlier catalogue entry for T46."],
  refs:["pedasa2018"]
});

function addHal(record) {
  addBodrumSite({area:"hal",place:["Бодрум, Галикарнас","Bodrum, Halikarnassos"],
    dossier:"research/bodrum/halikarnassos.md",...record});
}
addHal({
  id:"hal-myndos",type:"fortress",coords:[37.037674,27.413359],position:18147,score:5,
  name:["Миндские ворота","Myndos Gate","Myndos Kapısı"],
  periods:["classical"],dating:["IV век до н. э. · укрепления Мавсола","4th century BC · fortifications of Maussollos"],
  lead:["От западных ворот главная улица вела к северной стороне террасы Мавзолея.","The main street led from the western gate past the north side of the Mausoleum terrace."],
  story:["Это западный выезд из Галикарнаса в сторону Минда. Античное название ворот — Трипилон. В 1998–2000 годах археологи раскрыли и частично восстановили комплекс. Сразу за стеной начинался некрополь.","This was the road out of Halicarnassus towards Myndos. The gate was also called the Tripylon. Excavation and partial restoration in 1998–2000 revealed a cemetery just beyond the defences."],
  refs:["halWall","halMaus","halNec"]
});
addHal({
  id:"hal-mausoleum",type:"tomb",coords:[37.03783,27.424084],position:17374,score:5,access:"museum",
  name:["Галикарнасский Мавзолей","Mausoleum at Halicarnassus","Halikarnas Mozolesi"],
  periods:["classical"],dating:["Около 360–350 годов до н. э.","Around 360–350 BC"],
  lead:["Гробница Мавсола стояла в углу огромной террасы длиной около 242 метров.","The tomb of Maussollos stood near one corner of a terrace some 242 metres long."],
  story:["На плане легко перепутать два прямоугольника. Внешний обозначает всю террасу шириной около 105 метров. Вырубка в скале под саму гробницу гораздо меньше, около 32,5 × 38,5 метра. Над высоким подиумом поднималась колоннада.","Two rectangles on the plan tell different stories. The outer one represents the entire terrace, about 105 m wide. The bedrock cutting for the tomb measures only about 32.5 × 38.5 m. A colonnade rose above a high podium."],
  note:["Музей под открытым небом. Расписание на сайте музея.","Open-air museum. Check the museum website for hours."],
  refs:["halMaus","halPlan"]
});
addHal({
  id:"hal-theatre",type:"building",coords:[37.040066,27.421423],position:17373,score:5,access:"open",
  name:["Театр Галикарнаса","Theatre of Halicarnassus","Bodrum Antik Tiyatrosu"],
  periods:["classical","hellenistic"],dating:["IV век до н. э. по музейной датировке · у SDU эллинизм","4th century BC in the museum guide · Hellenistic in the SDU catalogue"],
  lead:["С южного склона Гёктепе зрители смотрели поверх сцены в сторону моря.","On the south slope of Göktepe the audience looked across the stage towards the sea."],
  story:["Ряды сидений охватывают орхестру подковой. Турецкое министерство культуры датирует театр IV веком до н. э., а датская экспедиция помещает его в эллинистический раздел. Две рубрики на карте отражают это различие. Отдельные строительные фазы по ним установить нельзя.","The seating curves around the orchestra in a horseshoe. The Turkish ministry dates the theatre to the fourth century BC. The Danish project lists it under the Hellenistic period. The two filters reflect those classifications. They do not establish separate building phases."],
  note:["Открытая площадка, где проходят представления. Проверьте расписание.","An outdoor performance venue. Check the schedule."],
  refs:["halTheatre","halPlan"]
});
addHal({
  id:"hal-west",type:"necropolis",coords:[37.03672,27.41277],precision:"area",position:["SDU · fig. 1 / 10",BODRUM_REFS.halReport[1]],score:4,
  name:["Западный некрополь","Western necropolis","Myndos Kapısı Batı Nekropolü"],
  periods:["roman","late-antique"],dating:["Конец II–V век н. э.","Late 2nd to 5th century AD"],
  lead:["Снаружи Миндских ворот открыли не менее 22 монументальных гробниц.","At least 22 monumental tombs were uncovered outside the Myndos Gate."],
  story:["На мозаике в преддверии гробницы № 2 собака преследует оленя. По аналогиям эту сцену относят ко второй половине III или началу IV века. Маркер обозначает весь некрополь.","On the mosaic floor of the anteroom of Tomb 2 a dog pursues a stag. Parallels date the scene to the later third or early fourth century. The marker represents the cemetery as a whole."],
  refs:["halNec","halReport"]
});
addHal({
  id:"hal-charidemos",type:"building",coords:[37.03670,27.41922],precision:"area",position:["SDU · fig. 1 / 3",BODRUM_REFS.halReport[1]],score:5,
  name:["Дом Харидема","House of Charidemos","Kharidemos Evi"],
  periods:["late-antique"],dating:["Середина или вторая половина V века н. э.","Mid to later 5th century AD"],
  lead:["Имя Харидема сохранилось в греческой надписи прямо на полу комнаты с апсидой.","A Greek inscription in the floor of an apsidal room preserves the name Charidemos."],
  story:["Комнаты с мозаиками группировались вокруг двух дворов. Западную часть дома Чарльз Ньютон открыл ещё в 1856 году. Только после раскопок на улице Фиркатайн в 1990-х стало ясно, как две части здания соединялись. На рисунке 2 их можно увидеть вместе.","Mosaic rooms surrounded two courtyards. Charles Newton excavated the west part in 1856. Work on Firkatayn Street in the 1990s revealed how the two halves fitted together. Figure 2 shows both parts on a single plan."],
  refs:["charidemos","halReport","halPlan"]
});
addHal({
  id:"hal-hospital",type:"building",coords:[37.039951,27.429449],position:100715,score:4,
  name:["Дом и базилика в Тюрккуюсу","House and basilica at Türkkuyusu","Amerikan Hastanesi mozaikleri"],
  periods:["late-antique"],dating:["Поздняя Античность","Late Antiquity"],
  lead:["В 2018 году археологи Бодрумского музея открыли мозаичные полы на территории больницы.","In 2018 Bodrum Museum archaeologists uncovered mosaic floors on hospital grounds."],
  story:["На плане экспедиции это номер 5. В том же отчёте рассматривается ещё один мозаичный комплекс в другом районе города. Здесь показан только участок Американской больницы.","The expedition labels this site number 5. Its report also discusses a second mosaic complex elsewhere in town. This marker covers only the American Hospital site."],
  note:["Территория действующей больницы. Посещение раскопа не подтверждено.","Working hospital grounds. Visitor access to the excavation is unconfirmed."],
  refs:["halReport","halPlan"]
});
addHal({
  id:"hal-stadium",type:"building",coords:[37.039452,27.432819],position:81787,score:3,
  name:["Стадион Галикарнаса","Stadium of Halicarnassus","Halikarnassos Stadionu"],
  periods:["roman"],dating:["Римская императорская эпоха","Roman Imperial period"],
  lead:["На востоке города вытянутый стадион вписан между кварталами и укреплениями.","The elongated stadium appears between the city blocks and the eastern defences."],
  story:["На плане он подписан как Stadion. Сравните его длинную ось с полукругом театра на противоположном склоне. Контур на публикации передаёт положение сооружения в городе, степень сохранности стен на местности по нему определить нельзя.","Look for Stadion on the plan. Compare its long axis with the semicircular theatre to the west. The drawing places the structure in the city but does not indicate how much masonry is visible today."],
  refs:["halPlan","halWall"]
});
addHal({
  id:"hal-port",type:"harbor",coords:[37.033745,27.429018],position:65266,score:4,access:"submerged",
  name:["Затопленный мол","Submerged mole","Halikarnassos batık mendireği"],
  periods:["undated"],dating:["Строительная дата не установлена","Construction date unresolved"],
  lead:["На восточном краю бухты линия мола продолжается под водой.","A breakwater extends underwater at the eastern edge of the bay."],
  story:["На схеме городской стены найдите надпись Submerged Mole к северу от мыса Зефирион. В каталоге отмечена одна точка сооружения. Его длину и дату по этой отметке определять нельзя.","On the fortification plan look for Submerged Mole north of Zephyrion. The gazetteer marks one location on the structure. Its length and date cannot be inferred from this single point."],
  note:["Подводный объект. Маркер предназначен для чтения плана гавани.","Submerged structure. The marker is for reading the harbour plan."],
  refs:["halWall","halPlan"]
});
addHal({
  id:"hal-zephyrion",type:"fortress",coords:[37.03182,27.42927],position:["Mapcarta · Bodrum Castle","https://mapcarta.com/32124588"],precision:"area",score:5,
  name:["Зефирион и замок Святого Петра","Zephyrion and St Peter’s Castle","Bodrum Kalesi"],
  periods:["classical","late-antique"],dating:["Классическая эпоха и поздняя Античность · замок с XV века","Classical and Late Antique remains · castle from the 15th century"],
  lead:["В стены средневековых башен попали камни с античными надписями.","Stones with ancient inscriptions were reused in the medieval towers."],
  story:["В Итальянской башне сохранилась надпись со списком предполагаемых жрецов Аполлона. На верхней террасе мыса найден мозаичный пол. По орнаменту его относят к V веку н. э. Положение дворца Мавсола на мысу остаётся предметом дискуссии. Здесь отмечен сам мыс.","An inscription in the Italian Tower is thought to list priests of Apollo. The patterns on a mosaic floor found on an upper terrace suggest a date in the fifth century AD. The location of Maussollos’ palace remains debated. This point represents the promontory."],
  refs:["zephyrion","halApollo","halPalace","halReport","halPlan"]
});
addHal({
  id:"hal-salmakis",type:"fountain",coords:[37.030258,27.42103],position:100696,score:5,
  name:["Источник Салмакиды","Salmakis Fountain","Salmakis Çeşmesi"],
  periods:["hellenistic"],dating:["Эллинистический период","Hellenistic period"],
  lead:["На стене у источника сохранилась поэма в шестьдесят строк о самом Галикарнасе.","A sixty-line poem celebrating Halicarnassus survives on a wall at the fountain."],
  story:["В 1995 году надпись обнаружили на месте, на задней стене помещения III. В начале поэмы автор обращается к Афродите. В её рассказе встречаются нимфа Салмакида и Гермафродит. На плане ищите центральную часть B.","The inscription was discovered in place in 1995, on the back wall of room III. The poet invokes Aphrodite, whose account includes Salmakis and Hermaphroditos. Look for the central section B on the plan."],
  refs:["halSal","halPlan"]
});
BODRUM_CONNECTIONS.push(
  ["pedasa-acropolis","pedasa-t1"],["pedasa-acropolis","pedasa-athena"],
  ["pedasa-t1","pedasa-t79"],["pedasa-athena","pedasa-t46"],
  ["hal-myndos","hal-west"],["hal-myndos","hal-mausoleum"],["hal-mausoleum","hal-theatre"],
  ["hal-charidemos","hal-hospital"],["hal-charidemos","hal-west"],["hal-stadium","hal-theatre"],
  ["hal-zephyrion","hal-port"],["hal-salmakis","hal-port"]
);
