"use strict";
const ATLAS = {
  map: "bodrum.html",
  bounds: BODRUM_SITES.map(site => site.coords),
  periods: BODRUM_PERIODS,
  sites: BODRUM_SITES,
  images: typeof BODRUM_IMAGES === "undefined" ? {} : BODRUM_IMAGES,
  shapes: { wall:"square", terrace:"square", tower:"square", temple:"tri", fountain:"tri", city: "circle", spring:"tri", building:"square", wreck:"diamond", settlement: "circle", harbor: "circle", fortress: "square", necropolis: "diamond", tomb: "diamond", sanctuary: "tri", cave: "circle", press: "tri", quarry: "tri" },
  mapText: {
    ru: {
      regionName: "Бодрум и Ялыкавак",
      moreFilters: "Доступ, тип и значимость", closedFilter: "закрыто или доступ неизвестен", accClosed: "Доступ не проверен",
      locUncertain: "Примерная привязка · не вход на объект",
      sigLabel: "Значимость памятника", mustSee: "★ Значимость 5/5",
      subtitle: "От курганов Педасы до улиц Галикарнаса. Нажмите на название со счётчиком, чтобы рассмотреть отдельные памятники.",
      reading: "Эпохи и литература", searchPh: "Поиск по названию, включая турецкое",
      shapeCircle: "Поселение · гавань · пещера", shapeTri: "Святыни · мастерские",
      shapeSquare:"Крепости · здания", typeName: {wall:"укрепления",terrace:"земледельческие террасы",tower:"башня",temple:"святилище",fountain:"источник",tomb:"гробница",city:"город",spring:"святой источник",building:"здание",wreck:"кораблекрушение",fortress:"крепость",settlement:"поселение",necropolis:"некрополь",harbor:"гавань",cave:"пещера",quarry:"каменоломня",press:"маслодавильня",sanctuary:"церковь"}, shapeDiamond: "Гробницы · некрополи · кораблекрушения",
      sources: "Карта полуострова Бодрум · Esri, CARTO, OpenStreetMap.",
      waiting: "Идёт сбор данных", waitingList: "Пока можно изучить рельеф и спутниковые снимки."
    },
    en: {
      regionName: "Bodrum and Yalıkavak",
      moreFilters: "Access, type and significance", closedFilter: "closed or access unknown", accClosed: "Access unverified",
      locUncertain: "Approximate location · not an entrance",
      sigLabel: "Site significance", mustSee: "★ Significance 5/5",
      subtitle: "From the tombs of Pedasa to the streets of Halicarnassus. Select a place name with a count to explore its sites.",
      reading: "Periods and reading list", searchPh: "Search by name, including Turkish",
      shapeCircle: "Settlement · harbour · cave", shapeTri: "Worship · industry",
      shapeSquare:"Forts · buildings", typeName: {wall:"fortifications",terrace:"agricultural terraces",tower:"tower",temple:"sanctuary",fountain:"fountain",tomb:"tomb",city:"city",spring:"holy well",building:"building",wreck:"shipwreck",fortress:"fortress",settlement:"settlement",necropolis:"necropolis",harbor:"harbour",cave:"cave",quarry:"quarry",press:"olive press",sanctuary:"church"}, shapeDiamond: "Tombs · wrecks",
      sources: "Bodrum Peninsula · Esri, CARTO, OpenStreetMap.",
      waiting: "Research in progress", waitingList: "Explore the terrain and satellite imagery while we check the first sites."
    }
  },
  timelineText: {
    ru: {
      title: "Полуостров Бодрум",
      intro: "Ялыкавак, Галикарнас и окрестности Асарлыка. Восемь эпох задают порядок работы с находками и публикациями.",
      note: "У Ялыкавака археологи проследили северную стену Бургаз-Тепе примерно на 250 метров. Уже после первых 15 метров в кладке встречаются разрывы. На плане вся линия видна лучше, чем на местности. См. Дилер и Гюмюш, с. 155 и 164.",
      reading: "Литература и справочные материалы"
    },
    en: {
      title: "Bodrum Peninsula",
      intro: "Yalıkavak, Halicarnassus and the area around Asarlık. Eight periods guide our review of finds and publications.",
      note: "Near Yalıkavak, archaeologists traced the north wall of Burgaz Tepe for about 250 metres. After the first 15 metres, gaps appear in the masonry. The plan makes the full line easier to see than it is on the ground. See Diler and Gümüş, pp. 155 and 164.",
      reading: "Reading list and reference material"
    }
  },
  reading: [
    ["A. Diler et al. · 2021 · 237", "Pedasa Kazı ve Araştırmaları · Akropolis · 16", BODRUM_REFS.pedasa[1]],
    ["Ş. Gümüş · KST 41/1 · 39–41", "Pedasa 2018 · T79, T46", BODRUM_REFS.pedasa2018[1]],
    ["H. Bulut · 2018", "Pedasa Athena Kutsal Alanı Arkaik Dönem Fayans Adak Sunuları", BODRUM_REFS.pedasaAthena[1]],
    ["Turkish-Danish project · 2023 · fig. 1", "Plan of Bodrum · N. Bargfeldt", BODRUM_REFS.halReport[1]],
    ["SDU · Halikarnassos", "The Maussolleion", BODRUM_REFS.halMaus[1]],
    ["SDU · Halikarnassos", "The Western Necropolis outside the Myndos Gate", BODRUM_REFS.halNec[1]],
    ["M. Şahin · 2006 · p. 179", "Myndos 2004 · Harita, Çizim 1", BODRUM_REFS.myndosSurvey[1]],
    ["M. Şahin et al. · 2011 · p. 168", "Myndos · Asar Adası · Çizim 1–2", BODRUM_REFS.island[1]],
    ["M. Şahin · 2014 · pp. 64–69", "A New Discovery in the Myndos Harbor Survey · The West Harbor", MYNDOS_PDF.ports],
    ["D. Şahin & Y. S. Şener · 2015", "The Basilica Mosaic on Asar Island at Myndos", MYNDOS_PDF.mosaic],
    ["Diler · 2019 · pp. 526–531", "Early Iron Age Termera (Asarlık) · figs. 2–14", "https://www.academia.edu/42482721/EARLY_IRON_AGE_TERMERA_ASARLIK_"],
    ["Dumankaya · 2015", "Koyunbaba Ancient Stone Quarry Dock", BODRUM_REFS.dock[1]],
    ["Diler · 2010", "Olive Oil and Wine Production of the Halikarnassos Peninsula in Karia", BODRUM_REFS.presses[1]],
    ["Küçük · 2001", "Bodrum-Yalıkavak ve çevresi · Yüzey araştırması", BODRUM_REFS.kudur[1]],
    ["Diler & Gümüş · 2016 · pp. 154–155, 164", "Yalıkavak Geriş Köyü Burgaztepe · 2015-AST 33 / 1. C · Harita 2", "https://ukaas.ktb.gov.tr/TR-389974/arastirma-sonuclari-toplantisi.html"],
    ["Carstens · 2011 · pp. 484–486", "Early Tombs in the Halikarnassian Region · Fig. 4", "https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Halicarnassus-Carstens2011.pdf#page=5"],
    ["Mokrišová · 2023 · Figs. 5–7", "Asarlık · Figs. 5–7", "https://doi.org/10.1017/S0066154623000042"],
    ["Bean & Cook · 1955", "The Halicarnassus Peninsula", "https://www.cambridge.org/core/journals/annual-of-the-british-school-at-athens/article/abs/halicarnassus-peninsula/1FB77F034D962FE5BC356F9168898532"],
    ["Radt · 1970", "Siedlungen und Bauten auf der Halbinsel von Halikarnassos", "https://katalog.bibliothek.kit.edu/bib/551367"],
    ["Özer & Şimşek Özer · 2017", "Asarlık Paton Tomb O", "https://dergipark.org.tr/en/pub/collan/article/919736"],
    ["Özer · 2018", "Pedasa’dan Erken Demir Çağ Başlarına Ait Mezar Platformları ve Urne Pithoslar", "https://dergipark.org.tr/tr/pub/tubaar/article/925515"],
    ["Bodrum Belediyesi", "Termera", "https://www.bodrum.bel.tr/leleg_uygarligi.php?id=31"]
  ]
};
