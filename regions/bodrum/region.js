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
      subtitle: "Кария · Полуостров Бодрум. Точки появятся после сверки названий, датировок и координат с публикациями.",
      reading: "Эпохи и литература", searchPh: "Поиск по названию, включая турецкое",
      shapeCircle: "Поселение · гавань", shapeDiamond: "Некрополь · гробница",
      sources: "Карта полуострова Бодрум · Esri, CARTO, OpenStreetMap.",
      waiting: "Идёт сбор данных", waitingList: "Пока можно изучить рельеф и спутниковые снимки."
    },
    en: {
      regionName: "Bodrum and Yalıkavak",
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
      note: "Границы эпох условны. Вопросы к источникам помогут отдельно датировать строительство, перестройку и повторное использование памятников.",
      reading: "Литература и справочные материалы"
    },
    en: {
      title: "Bodrum Peninsula",
      intro: "Yalıkavak, Halicarnassus and the area around Asarlık. Seven periods guide our review of finds and publications.",
      note: "Dates are approximate. The questions below guide our research into construction, rebuilding and reuse.",
      reading: "Reading list and reference material"
    }
  },
  reading: [
    ["Bean & Cook · 1955", "The Halicarnassus Peninsula", "https://www.cambridge.org/core/journals/annual-of-the-british-school-at-athens/article/abs/halicarnassus-peninsula/1FB77F034D962FE5BC356F9168898532"],
    ["Radt · 1970", "Siedlungen und Bauten auf der Halbinsel von Halikarnassos", "https://katalog.bibliothek.kit.edu/bib/551367"],
    ["Özer & Şimşek Özer · 2017", "Asarlık Paton Tomb O", "https://dergipark.org.tr/en/pub/collan/article/919736"],
    ["Özer · 2018", "Pedasa’dan Erken Demir Çağ Başlarına Ait Mezar Platformları ve Urne Pithoslar", "https://dergipark.org.tr/tr/pub/tubaar/article/925515"],
    ["Bodrum Belediyesi", "Termera", "https://www.bodrum.bel.tr/leleg_uygarligi.php?id=31"]
  ]
};
