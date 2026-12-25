// Provisional, ordered filters. These broad labels do not date individual sites.
"use strict";
const BODRUM_PERIODS = [
  {
    id: "iron", color: "#a87952",
    name: { ru: "Ранний железный век", en: "Early Iron Age" },
    dateText: { ru: "ок. XII–VIII вв. до н. э.", en: "c. 12th–8th centuries BCE" },
    blurb: { ru: "Какие находки из погребений Асарлыка позволяют уточнить их дату?", en: "Which finds help date the burials at Asarlık?" }
  },
  {
    id: "archaic", color: "#528e7e",
    name: { ru: "Архаика", en: "Archaic" },
    dateText: { ru: "VIII – начало V в. до н. э.", en: "c. 8th–early 5th centuries BCE" },
    blurb: { ru: "Какие поселения у Ялыкавака отмечены на планах полуострова?", en: "Which settlements near Yalıkavak appear on survey plans of the peninsula?" }
  },
  {
    id: "classical", color: "#508dc7",
    name: { ru: "Классическая эпоха", en: "Classical" },
    dateText: { ru: "V–IV вв. до н. э.", en: "5th–4th centuries BCE" },
    blurb: { ru: "Как менялась планировка Галикарнаса при Мавсоле?", en: "How did the street plan of Halicarnassus change under Mausolus?" }
  },
  {
    id: "hellenistic", color: "#8668be",
    name: { ru: "Эллинизм", en: "Hellenistic" },
    dateText: { ru: "конец IV – I в. до н. э.", en: "Late 4th–1st centuries BCE" },
    blurb: { ru: "Какие участки укреплений перестраивали после походов Александра?", en: "Which stretches of fortification were rebuilt after Alexander’s campaigns?" }
  },
  {
    id: "roman", color: "#c45c42",
    name: { ru: "Римская эпоха", en: "Roman" },
    dateText: { ru: "I в. до н. э. – III в. н. э.", en: "1st century BCE–3rd century CE" },
    blurb: { ru: "Какие части театра Галикарнаса исследователи относят к римскому времени?", en: "Which parts of the theatre at Halicarnassus have been dated to the Roman period?" }
  },
  {
    id: "late-antique", color: "#b48025",
    name: { ru: "Поздняя античность", en: "Late Antiquity" },
    dateText: { ru: "IV–VII вв.", en: "4th–7th centuries CE" },
    blurb: { ru: "Где на полуострове сохранились мозаики с надёжной датировкой?", en: "Where on the peninsula have securely dated mosaics survived?" }
  },
  {
    id: "byzantine", color: "#637eb4",
    name: { ru: "Византийская эпоха", en: "Byzantine" },
    dateText: { ru: "VII–XIII вв.", en: "7th–13th centuries CE" },
    blurb: { ru: "Как различить античные стены и поздние укрепления побережья?", en: "How can we distinguish ancient walls from later coastal defences?" }
  }
];
