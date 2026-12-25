"use strict";
const ATLAS = {
  map: "bodrum.html",
  bounds: [[36.96, 27.215], [37.16, 27.475]],
  periods: BODRUM_PERIODS,
  sites: BODRUM_SITES,
  images: typeof BODRUM_IMAGES === "undefined" ? {} : BODRUM_IMAGES,
  shapes: { city: "circle", settlement: "circle", harbor: "circle", fortress: "square", necropolis: "diamond", tomb: "diamond", sanctuary: "tri" },
  mapText: {
    ru: {
      regionName: "Бодрум и Ялыкавак",
      sigLabel: "Значимость памятника", mustSee: "★ Значимость 5/5",
      subtitle: "Кария · Полуостров Бодрум. Точки появятся после сверки названий, датировок и координат с публикациями.",
      reading: "Эпохи и литература", searchPh: "Поиск по названию, включая турецкое",
      shapeCircle: "Поселение · гавань", shapeDiamond: "Некрополь · гробница",
      sources: "Карта полуострова Бодрум · Esri, CARTO, OpenStreetMap.",
      waiting: "Идёт сбор данных", waitingList: "Пока можно изучить рельеф и спутниковые снимки."
    },
    en: {
      regionName: "Bodrum and Yalıkavak",
      sigLabel: "Site significance", mustSee: "★ Significance 5/5",
      subtitle: "We are checking names, dates and locations against published sources before adding the first sites.",
      reading: "Periods and reading list", searchPh: "Search by name, including Turkish",
      shapeCircle: "Settlement · harbour", shapeDiamond: "Necropolis · tomb",
      sources: "Bodrum Peninsula · Esri, CARTO, OpenStreetMap.",
      waiting: "Research in progress", waitingList: "Explore the terrain and satellite imagery while we check the first sites."
    }
  },
  timelineText: {
    ru: {
      title: "Полуостров Бодрум",
      intro: "Ялыкавак, Галикарнас и окрестности Асарлыка. Семь эпох задают порядок работы с находками и публикациями.",
      note: "Как читать план археологической разведки? У Ялыкавака археологи проследили северную стену Бургаз-Тепе примерно на 250 метров. Уже после первых 15 метров в кладке встречаются разрывы. На плане вся линия видна лучше, чем на местности. См. Дилер и Гюмюш, с. 155 и 164.",
      reading: "Литература и справочные материалы"
    },
    en: {
      title: "Bodrum Peninsula",
      intro: "Yalıkavak, Halicarnassus and the area around Asarlık. Seven periods guide our review of finds and publications.",
      note: "How do you read a survey plan? Near Yalıkavak, archaeologists traced the north wall of Burgaz Tepe for about 250 metres. After the first 15 metres, gaps appear in the masonry. The plan makes the full line easier to see than it is on the ground. See Diler and Gümüş, pp. 155 and 164.",
      reading: "Reading list and reference material"
    }
  },
  reading: [
    ["Diler & Gümüş · 2016 · pp. 154–155, 164", "Yalıkavak Geriş Köyü Burgaztepe · 2015-AST 33 / 1. C · Harita 2", "https://ukaas.ktb.gov.tr/TR-389974/arastirma-sonuclari-toplantisi.html"],
    ["Carstens · 2011 · pp. 484–486", "Early Tombs in the Halikarnassian Region · Fig. 4", "https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Halicarnassus-Carstens2011.pdf#page=5"],
    ["Mokrišová · 2023 · Figs. 5–7", "Who were the Lelegians?", "https://doi.org/10.1017/S0066154623000042"],
    ["Bean & Cook · 1955", "The Halicarnassus Peninsula", "https://www.cambridge.org/core/journals/annual-of-the-british-school-at-athens/article/abs/halicarnassus-peninsula/1FB77F034D962FE5BC356F9168898532"],
    ["Radt · 1970", "Siedlungen und Bauten auf der Halbinsel von Halikarnassos", "https://katalog.bibliothek.kit.edu/bib/551367"],
    ["Özer & Şimşek Özer · 2017", "Asarlık Paton Tomb O", "https://dergipark.org.tr/en/pub/collan/article/919736"],
    ["Özer · 2018", "Pedasa’dan Erken Demir Çağ Başlarına Ait Mezar Platformları ve Urne Pithoslar", "https://dergipark.org.tr/tr/pub/tubaar/article/925515"],
    ["Bodrum Belediyesi", "Termera", "https://www.bodrum.bel.tr/leleg_uygarligi.php?id=31"]
  ]
};
