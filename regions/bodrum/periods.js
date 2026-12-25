// Provisional, ordered filters. These broad labels do not date individual sites.
"use strict";
const BODRUM_PERIODS = [
  {
    id: "prehistoric", color: "#99465d",
    name: { ru: "Энеолит и бронзовый век", en: "Chalcolithic and Bronze Age" },
    dateText: { ru: "До раннего железного века", en: "Before the Early Iron Age" },
    blurb: { ru: "В пещере у Гюндогана нашли обломки лепной керамики. Они дают представление о жизни на полуострове задолго до появления античных городов.", en: "Handmade pottery found in a cave near Gündoğan offers a glimpse of life before the ancient cities." }
  },
  {
    id: "iron", color: "#a87952",
    name: { ru: "Ранний железный век", en: "Early Iron Age" },
    dateText: { ru: "ок. XII–VIII вв. до н. э.", en: "c. 12th–8th centuries BCE" },
    blurb: { ru: "Урны и каменные погребальные камеры Асарлыка сохранили следы разных погребальных обычаев.", en: "Urns and stone chambers at Asarlık preserve evidence of different burial practices." }
  },
  {
    id: "archaic", color: "#528e7e",
    name: { ru: "Архаика", en: "Archaic" },
    dateText: { ru: "VIII – начало V в. до н. э.", en: "c. 8th–early 5th centuries BCE" },
    blurb: { ru: "На акрополе Термеры нашли архаическую керамику. Возраст посуды помогает датировать присутствие людей на холме.", en: "Archaic pottery on the acropolis of Termera helps date human activity on the hill." }
  },
  {
    id: "classical", color: "#508dc7",
    name: { ru: "Классическая эпоха", en: "Classical" },
    dateText: { ru: "V–IV вв. до н. э.", en: "5th–4th centuries BCE" },
    blurb: { ru: "Из зелёного камня Коюнбабы строили Мавзолей в Галикарнасе. На берегу сохранился причал для вывоза блоков.", en: "Green stone from Koyunbaba was used in the Mausoleum at Halicarnassus. A dock for shipping the blocks survives on the coast." }
  },
  {
    id: "hellenistic", color: "#8668be",
    name: { ru: "Эллинизм", en: "Hellenistic" },
    dateText: { ru: "конец IV – I в. до н. э.", en: "Late 4th–1st centuries BCE" },
    blurb: { ru: "В Галикарнасе на стене у источника Салмакиды сохранилась поэма в шестьдесят строк. В ней сама Афродита рассказывает о городе.", en: "A sixty-line poem survives on a wall at the Salmakis Fountain in Halicarnassus. In it, Aphrodite tells the story of the city." }
  },
  {
    id: "roman", color: "#c45c42",
    name: { ru: "Римская эпоха", en: "Roman" },
    dateText: { ru: "I в. до н. э. – III в. н. э.", en: "1st century BCE–3rd century CE" },
    blurb: { ru: "На затопленном волноломе Минда нашли обломки двух судов и фрагменты амфор. Керамика помогает проследить морскую торговлю.", en: "Two wrecks and amphora fragments on the submerged breakwater at Myndos offer clues to maritime trade." }
  },
  {
    id: "late-antique", color: "#b48025",
    name: { ru: "Поздняя античность", en: "Late Antiquity" },
    dateText: { ru: "IV–VII вв.", en: "4th–7th centuries CE" },
    blurb: { ru: "В доме Харидема в Галикарнасе мозаичные полы окружали два двора. В Термере в это время ещё пользовались цистерной на акрополе.", en: "In Halicarnassus, mosaic floors surrounded two courtyards in the House of Charidemos. At Termera the summit cistern remained in use." }
  },
  {
    id: "byzantine", color: "#637eb4",
    name: { ru: "Византийская эпоха", en: "Byzantine" },
    dateText: { ru: "VII–XIII вв.", en: "7th–13th centuries CE" },
    blurb: { ru: "Крепость Стробилос возвышалась над гаванью Аспата. С холма были видны подходы к порту.", en: "The fortress of Strobilos overlooked Aspat bay and the approaches to its harbour." }
  },
  {
    id: "undated", color: "#737f8c",
    name: { ru: "Без датировки", en: "Undated" },
    dateText: { ru: "Вне шкалы эпох", en: "Outside the chronology" },
    blurb: { ru: "Здесь собраны памятники без надёжной датировки.", en: "These sites have no secure date." }
  }
];
