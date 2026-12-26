"use strict";
const ATLAS = {
  map: "pontus.html",
  periods: PONTUS_PERIODS,
  sites: PONTUS_SITES,
  images: typeof PONTUS_IMAGES === "undefined" ? {} : PONTUS_IMAGES,
  horizon: PONTUS_HORIZON,
  scythians: true, // Compatibility for previously cached timeline scripts.
  feature: {id:"scythians", after:"pre-greek", color:"#a97b2c", copy:"scy",
    sites:["kul-oba", "kostromskaya", "kelermes", "ulsky", "seven-brothers"]},
  mapText: {
    ru: {
      subtitle: "Античные города Северного Причерноморья: греческие колонии, Боспорское царство, дорийский Херсонес, скифский Неаполь и римские крепости — от архаики до Византии. Цвет точки = первая эпоха (основание), форма = тип объекта.",
      searchPh: "Поиск: Пантикапей, Фанагория, Танаис…",
      shapeCircle: "Город · поселение", shapeSquare: "Крепость", shapeDiamond: "Некрополь", shapeTri: "Святилище", shapeKurgan: "Скифы Причерноморья",
      sources: "Данные: КБН/IOSPE, Страбон, ИА РАН, музеи · полные досье — research/pontus/. Карта: Esri, CARTO, OpenStreetMap.",
      typeName: { city: "город", settlement: "поселение", fortress: "крепость", necropolis: "некрополь", sanctuary: "святилище", harbor: "гавань", tomb: "гробница", kurgan: "скифский курган" },
    },
    en: {
      subtitle: "Ancient cities of the North Black Sea: Greek colonies, the Bosporan Kingdom, Dorian Chersonesos, Scythian Neapolis and Roman forts — from the Archaic age to Byzantium. Marker colour = earliest (founding) era, shape = site type.",
      searchPh: "Search: Pantikapaion, Phanagoria, Tanais…",
      shapeCircle: "City · settlement", shapeSquare: "Fortress", shapeDiamond: "Necropolis", shapeTri: "Sanctuary", shapeKurgan: "Pontic Scythians",
      sources: "Data: CIRB/IOSPE, Strabo, IA RAS, museums · full dossiers — research/pontus/. Map: Esri, CARTO, OpenStreetMap.",
      typeName: { city: "city", settlement: "settlement", fortress: "fortress", necropolis: "necropolis", sanctuary: "sanctuary", harbor: "harbour", tomb: "tomb", kurgan: "Scythian kurgan" },
    }
  },
  timelineText: {
    ru: {
      title: "Хронология Северного Причерноморья",
      intro: "От первых ионийских колоний на Боспоре Киммерийском до византийских крепостей Зихии — полторы тысячи лет греческих городов, Боспорского царства, римского протектората и Византии на берегах двух морей. Каждая эпоха окрашена своим цветом — те же цвета ждут вас на карте объектов.",
      note: "Атлас намеренно заканчивается на рубеже X–XI вв.: после этого Таматарха-Тмутаракань уходит в русское и золотоордынское средневековье — за рамки античной темы.",
      scy: {
        name: "🦌 Скифы Причерноморья",
        dates: "VII–IV вв. до н.э.",
        blurb: "Пока греки строили колонии на берегу, в степях Прикубанья и Крыма курганы скифской и синдо-меотской знати копили золото звериного стиля — часто работы тех же греков для скифских царей: Куль-Оба у Пантикапея, «костромской олень», келермесская пантера.",
        sites: "Курганы"
      }
    },
    en: {
      title: "Chronology of the North Black Sea",
      intro: "From the first Ionian colonies on the Cimmerian Bosporus to the Byzantine forts of Zichia — fifteen centuries of Greek cities, the Bosporan Kingdom, a Roman protectorate and Byzantium on the shores of two seas. Each era has its own color — the same colors await you on the sites map.",
      note: "The atlas deliberately stops at the 10th–11th c. threshold: after that Tamatarcha-Tmutarakan passes into Rus' and Golden-Horde medieval history — beyond the ancient theme.",
      scy: {
        name: "🦌 Pontic Scythians",
        dates: "7th–4th c. BCE",
        blurb: "While the Greeks built colonies on the coast, in the steppes of the Kuban and Crimea the kurgans of the Scythian and Sindo-Maeotian elite piled up gold in the animal style — often made by those same Greeks for Scythian kings: Kul-Oba by Panticapaeum, the 'Kostromskaya stag', the Kelermes panther.",
        sites: "Kurgans"
      }
    }
  },
  shapes: { city: "circle", settlement: "circle", harbor: "circle", fortress: "square", necropolis: "diamond", sanctuary: "tri", kurgan: "kurgan" }
};
