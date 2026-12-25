// Shared by the villas map, the archaeological map and the timeline.
// Positions are WGS84 [lat, lon]. A panel or an area is never a routing destination.
const IL_CAESAREA = {
  "hub": "caesarea-maritima",
  "sources": {
    "inpa": {
      "title": {
        "ru": "Национальный парк Кесарии",
        "en": "Caesarea National Park"
      },
      "url": "https://en.parks.org.il/reserve-park/caesarea-national-park/",
      "access": "web"
    },
    "unesco": {
      "title": {
        "ru": "ЮНЕСКО · Предварительный список № 1480",
        "en": "UNESCO · Tentative List 1480"
      },
      "url": "https://whc.unesco.org/en/tentativelists/1480",
      "access": "web"
    },
    "plan": {
      "title": {
        "ru": "Карта и путеводитель INPA",
        "en": "INPA map and guide"
      },
      "url": "https://static-en.parks.org.il/wp-content/uploads/2026/02/ENG_Caesarea-Park.pdf",
      "access": "pdf",
      "sizeBytes": null
    },
    "pool": {
      "title": {
        "ru": "Й. Патрич · План и описание дворца",
        "en": "J. Patrich · Palace plan and description"
      },
      "url": "https://pluto.huji.ac.il/~patrichj/my_scanned_articles/LA50363Patrich_ChapelStPaul.pdf",
      "access": "pdf",
      "sizeBytes": null,
      "citation": "Joseph Patrich, A Chapel of St. Paul at Caesarea Maritima, Liber Annuus 50, p. 368"
    },
    "porath": {
      "title": {
        "ru": "Й. Порат · Гонки при Ироде",
        "en": "Y. Porath · Herod’s circus"
      },
      "url": "https://www.cambridge.org/core/journals/journal-of-roman-archaeology/article/abs/herods-circus-at-caesarea-a-response-to-j-patrich-jra-14-269-83/0FE710BC95B8B402FA415EC0D1F892ED",
      "access": "restricted",
      "citation": "Y. Porath, Herod’s Circus at Caesarea: a response to J. Patrich, Journal of Roman Archaeology 16 (2003), 451–455"
    },
    "east": {
      "title": {
        "ru": "М. Хатер · К востоку от ипподрома",
        "en": "M. Hater · East of the racecourse"
      },
      "url": "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=26001",
      "access": "web",
      "citation": "Mohammed Hater, Caesarea, Hadashot Arkheologiyot 133, 2021"
    },
    "mithras": {
      "title": {
        "ru": "К. Стоба · Раскопки митрея",
        "en": "K. Stoba · Review of the Mithraeum excavations"
      },
      "url": "https://bmcr.brynmawr.edu/2019/2019.03.05/",
      "access": "web",
      "citation": "Kevin Stoba, The Mithraeum at Caesarea Maritima, vol. II, Bryn Mawr Classical Review 2019.03.05"
    },
    "water": {
      "title": {
        "ru": "Узи Ад · Верхний акведук",
        "en": "Uzi ‘Ad · The High Aqueduct"
      },
      "url": "https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=521&mag_id=112&print=nopic",
      "access": "web",
      "citation": "Uzi ‘Ad, Caesarea, The High Aqueduct in Nahal ‘Ada, Hadashot Arkheologiyot 119, 2007"
    },
    "cdc": {
      "title": {
        "ru": "Мозаика птиц · Описание на иврите",
        "en": "Birds Mosaic · Hebrew description"
      },
      "url": "https://caesarea.com/rec-leisure/%D7%A4%D7%A1%D7%99%D7%A4%D7%A1-%D7%94%D7%A6%D7%99%D7%A4%D7%95%D7%A8%D7%99%D7%9D-2/",
      "access": "web"
    },
    "birds": {
      "title": {
        "ru": "Й. Патрич · Мозаики виллы",
        "en": "J. Patrich · Villa mosaics"
      },
      "url": "https://online.flipbuilder.com/YBZ/kzql/files/basic-html/page168.html",
      "access": "web",
      "citation": "Joseph Patrich, A Walk to Caesarea, p. 168"
    },
    "syn": {
      "title": {
        "ru": "Синагога · История и реставрация",
        "en": "Synagogue · History and conservation"
      },
      "url": "https://caesarea.com/en/rec-leisure/the-ancient-synagogue/",
      "access": "web"
    },
    "vaults": {
      "title": {
        "ru": "Порт · Своды под храмом",
        "en": "Harbour · The vaults beneath the temple"
      },
      "url": "https://en.parks.org.il/new/spectacular-vaults-and-treasures-caesarea-harbor-visitors-center/",
      "access": "web"
    }
  },
  "places": [
    {
      "id": "caesarea-maritima",
      "name": {
        "ru": "Кесария Приморская",
        "en": "Caesarea Maritima",
        "he": "קיסריה"
      },
      "aliases": [
        "Кесария",
        "Кейсария",
        "Цезарея",
        "Кесария Приморская",
        "Caesarea",
        "Caesarea Maritima",
        "קיסריה"
      ],
      "coords": [32.5, 34.8917],
      "parent": null,
      "periods": [
        "roman",
        "hellenistic",
        "byzantine",
        "early-islamic",
        "medieval"
      ],
      "periodText": {
        "ru": "Эллинизм — Средневековье",
        "en": "Hellenistic to medieval"
      },
      "desc": {
        "ru": "Кесария выросла вокруг искусственной гавани Ирода. Над причалами возвышался храм Августа. К югу вдоль берега тянулись арена, дворец и театр. Позднее в городе появился второй ипподром, восточнее первого. Над гаванью сохранились укрепления крестоносцев.",
        "en": "Caesarea grew around Herod’s artificial harbour. A temple to Augustus overlooked the quays. The arena, promontory palace and theatre lay to the south. A second racecourse was later built inland. Crusader fortifications survive above the harbour."
      },
      "highlight": {
        "ru": "Город Ирода на берегу Средиземного моря",
        "en": "Herod’s Mediterranean port city"
      },
      "detail": {
        "ru": "Официальный план охватывает театр, порт и синагогу. Север на схеме слева. Номера в карточках соответствуют плану.",
        "en": "The official map covers the theatre, harbour and synagogue. North is to the left. Numbers on the cards follow the map."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Caesarea_Maritima_from_air.jpg",
        "author": "Eldar Eldadi",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
      },
      "accessKind": "park",
      "references": [
        ["inpa", ""],
        ["unesco", ""],
        ["plan", "", 1]
      ],
      "entrance": {
        "coords": [32.50194, 34.89346],
        "url": "https://www.openstreetmap.org/node/6585253987",
        "checked": "2026-12-25",
        "kind": "ticket-office"
      }
    },
    {
      "id": "caesarea-theatre",
      "name": {
        "ru": "Римский театр",
        "en": "Roman theatre",
        "he": "התיאטרון הרומי"
      },
      "aliases": [],
      "coords": [32.495995, 34.891056],
      "parent": "caesarea-maritima",
      "periods": ["roman", "byzantine"],
      "periodText": {
        "ru": "Рим и Византия",
        "en": "Roman and Byzantine"
      },
      "desc": {
        "ru": "Театр Ирода обращён к морю. Во II веке за сценой возвели трёхъярусный фасад, а в поздневизантийское время само здание превратили в крепость.",
        "en": "Herod’s theatre faces the sea. A three-storey stage façade was added in the second century CE. In late Byzantine times the building was converted into a fortress."
      },
      "highlight": {
        "ru": "Три яруса декораций за сценой",
        "en": "A three-storey backdrop"
      },
      "detail": {
        "ru": "Ворота театра обозначены цифрой 1, сам театр — цифрой 2.",
        "en": "The theatre gate is no. 1 and the theatre is no. 2 on the park map."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Caesarea_Theatre.jpg",
        "author": "pboyd04",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/"
      },
      "locator": {
        "url": "https://vici.org/vici/11915",
        "catalog": "Vici",
        "number": "11915",
        "contributors": ["Randal Gilbert", "Elżbieta"]
      },
      "accessKind": "park",
      "references": [
        ["plan", "№ 2", 1]
      ]
    },
    {
      "id": "caesarea-promontory-palace",
      "name": {
        "ru": "Дворец Ирода на мысе",
        "en": "Promontory Palace",
        "he": "ארמון הורדוס בקיסריה"
      },
      "aliases": [
        "дворец на мысе",
        "дворец ирода",
        "herod"
      ],
      "coords": [32.4971, 34.8897],
      "parent": "caesarea-maritima",
      "periods": [
        "roman"
      ],
      "periodText": {
        "ru": "Конец I века до н. э. и римское время",
        "en": "Late first century BCE and Roman period"
      },
      "desc": {
        "ru": "У самой воды в скале вырублен бассейн длиной 35 и шириной 18 метров. Он был наполнен пресной водой. Выше находился двор с залом для судебных заседаний.",
        "en": "The lower terrace surrounds a fresh-water pool cut into the rock, 35 metres long and 18 wide. The upper courtyard was part of the public wing, which included a judgement hall."
      },
      "highlight": {
        "ru": "Пресная вода над морем",
        "en": "Fresh water beside the sea"
      },
      "detail": {
        "ru": "Нижняя и верхняя террасы составляли единый комплекс. На плане отдельно отмечены дворец и зал суда.",
        "en": "The two terraces formed a single complex. The palace and the judgement hall are numbered separately."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Herods_Promontory_Palace_P1100197.JPG",
        "author": "Deror_avi",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
      },
      "accessKind": "park",
      "references": [
        ["pool", "368", 6],
        ["plan", "№ 5–6", 1]
      ]
    },
    {
      "id": "caesarea-coastal-hippodrome",
      "name": {
        "ru": "Приморский ипподром Ирода",
        "en": "Herodian seafront hippodrome",
        "he": "ההיפודרום של הורדוס"
      },
      "aliases": [
        "стадион",
        "арена",
        "гонки"
      ],
      "coords": [32.497936, 34.890533],
      "parent": "caesarea-maritima",
      "periods": [
        "roman"
      ],
      "periodText": {
        "ru": "Эпоха Ирода и римское время",
        "en": "Herodian and Roman periods"
      },
      "desc": {
        "ru": "Зрители видели за колесницами море. Со стороны берега у арены Ирода не было трибун. Кроме гонок здесь проходили состязания атлетов и гладиаторские бои.",
        "en": "There were no seats on the seaward side, so spectators could see the Mediterranean beyond the track. Herod’s arena also hosted athletic contests and gladiatorial fights."
      },
      "highlight": {
        "ru": "Арена, открытая к морю",
        "en": "A racecourse open to the sea"
      },
      "detail": {
        "ru": "На плане это № 7. Публикация Пората посвящена устройству арены и гонкам колесниц.",
        "en": "Site 7. Porath discusses the layout of the arena and chariot racing."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Caesarea_Hippodrome_P1080649.JPG",
        "author": "Deror_avi",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
      },
      "locator": {
        "url": "https://vici.org/vici/11916?lang=en",
        "catalog": "Vici",
        "number": "11916",
        "contributors": ["Randal Gilbert", "Voorburg, R.J.J."]
      },
      "related": "caesarea-eastern-hippodrome",
      "accessKind": "park",
      "references": [
        ["plan", "№ 7", 1],
        ["porath", "451–455"]
      ]
    },
    {
      "id": "caesarea-eastern-hippodrome",
      "name": {
        "ru": "Восточный ипподром",
        "en": "Eastern hippodrome",
        "he": "ההיפודרום המזרחי"
      },
      "aliases": ["обелиск", "гонки"],
      "coords": [32.49818, 34.898506],
      "parent": "caesarea-maritima",
      "periods": [
        "roman"
      ],
      "periodText": {
        "ru": "II век н. э.",
        "en": "Second century CE"
      },
      "desc": {
        "ru": "Во II веке появился второй ипподром, примерно в семистах метрах к востоку от приморского. На фотографии виден его обелиск.",
        "en": "A second racecourse was built in the second century CE about 700 metres east of the seafront arena. Its obelisk is visible in the photograph."
      },
      "highlight": {
        "ru": "Ипподром с обелиском",
        "en": "The racecourse with an obelisk"
      },
      "detail": {
        "ru": "Упомянут в описании № 7. В отчёте Хатера рассматривается участок примерно в 200 м восточнее этого ипподрома.",
        "en": "Mentioned under no. 7. Hater reports on an excavation about 200 m east of this racecourse."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:96459_caesarea_obelisk_and_eastern_hippodrome_PikiWiki_Israel.jpg",
        "author": "Israel Zeller",
        "license": "CC BY 2.5",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.5/"
      },
      "locator": {
        "url": "https://vici.org/vici/63475?lang=en",
        "catalog": "Vici",
        "number": "63475",
        "contributors": ["Ludwinski", "Voorburg, R.J.J."]
      },
      "related": "caesarea-coastal-hippodrome",
      "accessKind": "outside",
      "references": [
        ["plan", "§ 7", 1],
        ["east", "2021"]
      ]
    },
    {
      "id": "caesarea-mithraeum",
      "name": {
        "ru": "Митрей в складском своде",
        "en": "Mithraeum",
        "he": "מקדש מיתרה"
      },
      "aliases": [
        "митра",
        "митры",
        "храм митры"
      ],
      "coords": [32.500134, 34.891911],
      "parent": "caesarea-maritima",
      "periods": [
        "roman"
      ],
      "periodText": {
        "ru": "Римское время · III век н. э.",
        "en": "Roman period · third century CE"
      },
      "desc": {
        "ru": "Один из складов стал святилищем Митры. При раскопках нашли фрагменты настенной живописи и медальон со сценой заклания быка.",
        "en": "A warehouse vault was converted into a shrine to Mithras. Finds included fragments of painted scenes and a medallion showing Mithras killing a bull."
      },
      "highlight": {
        "ru": "Святилище в бывшем складе",
        "en": "A shrine in a former storeroom"
      },
      "detail": {
        "ru": "Свод относится к комплексу № 9. Путеводитель указывает III век. В научной литературе обсуждают и более раннюю дату начала культа.",
        "en": "Part of complex 9. The guide dates the shrine to the third century CE. Earlier dates for the beginning of worship have also been proposed."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Mithraeum%2C_a_1st_century_grain_storage_converted_into_into_a_Mithraeum_during_the_third_century_AD%2C_Caesarea_Maritima%2C_Israel_%2815040811544%29.jpg",
        "author": "Following Hadrian",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/"
      },
      "locator": {
        "url": "https://vici.org/vici/17857?lang=en",
        "catalog": "Vici",
        "number": "17857",
        "contributors": ["Voorburg, R.J.J.", "Zuzen"]
      },
      "accessKind": "interior",
      "references": [
        ["mithras", "2019.03.05"],
        ["plan", "§ 9", 2]
      ]
    },
    {
      "id": "caesarea-temple-platform",
      "name": {
        "ru": "Храмовая платформа",
        "en": "Temple platform",
        "he": "במת המקדש"
      },
      "aliases": [
        "октагон",
        "Август",
        "церковь"
      ],
      "coords": [32.501122, 34.891815],
      "parent": "caesarea-maritima",
      "periods": ["roman", "byzantine"],
      "periodText": {
        "ru": "Эпоха Ирода и конец V века",
        "en": "Herodian era and late fifth century CE"
      },
      "desc": {
        "ru": "От гавани к храму Августа поднималась широкая лестница. В конце V века на руинах храма построили восьмиугольную церковь.",
        "en": "A monumental staircase led up from the harbour towards the temple of Augustus. An octagonal church was built over the temple ruins at the end of the fifth century CE."
      },
      "highlight": {
        "ru": "От храма Августа к восьмиугольной церкви",
        "en": "From a temple to an octagonal church"
      },
      "detail": {
        "ru": "На одном месте сменились две постройки. На плане № 12. В сводах под платформой расположен центр для посетителей.",
        "en": "Two places of worship stood here in succession. The visitor centre occupies vaults supporting the platform, no. 12."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Temple_of_Roma_and_Augustus_%28Caesarea_Maritima%29_DSC05278.JPG",
        "author": "Lior Golgher",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
      },
      "locator": {
        "url": "https://vici.org/vici/17856",
        "catalog": "Vici",
        "number": "17856",
        "contributors": [
          "Voorburg, R.J.J."
        ]
      },
      "accessKind": "park",
      "references": [
        ["plan", "№ 12", 2]
      ]
    },
    {
      "id": "caesarea-harbour",
      "name": {
        "ru": "Гавань Ирода",
        "en": "Herodian harbour",
        "he": "נמל סבסטוס"
      },
      "aliases": [
        "порт",
        "себастос",
        "harbor",
        "себастос",
        "Sebastos"
      ],
      "coords": [32.502567, 34.889919],
      "parent": "caesarea-maritima",
      "periods": [
        "roman"
      ],
      "periodText": {
        "ru": "Эпоха Ирода",
        "en": "Herodian period"
      },
      "desc": {
        "ru": "Газон у подножия храмовой платформы занимает часть внутренней гавани. Дальше к западу лежали ещё два бассейна. Внешний защищал искусственный волнолом.",
        "en": "The lawns below the temple platform now cover part of the inner harbour. Two more basins lay to the west. An artificial breakwater protected the outer basin."
      },
      "highlight": {
        "ru": "Себастос и три портовых бассейна",
        "en": "Sebastos and its three basins"
      },
      "detail": {
        "ru": "Метка обозначает акваторию. На берегу есть информационный стенд о гавани Себастос. Часть сооружений находится под водой.",
        "en": "The pin represents the harbour basin. A shore-side panel describes Sebastos. Some remains are submerged."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Caesarea_ancient_Harbor.jpg",
        "author": "אסף.צ",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0/"
      },
      "locator": {
        "url": "https://vici.org/vici/44504?lang=en",
        "catalog": "Vici",
        "number": "44504",
        "contributors": ["Elżbieta", "Voorburg, R.J.J."]
      },
      "shore": {
        "url": "https://www.hmdb.org/m.asp?m=136547",
        "coords": [32.502067, 34.891133]
      },
      "accessKind": "park",
      "references": [
        ["plan", "№ 14", 2],
        ["vaults", ""]
      ]
    },
    {
      "id": "caesarea-high-aqueduct",
      "name": {
        "ru": "Верхний акведук у пляжа",
        "en": "High-level aqueduct",
        "he": "אמת המים הגבוהה"
      },
      "aliases": ["водовод", "пляж"],
      "coords": [32.51247, 34.8965],
      "parent": "caesarea-maritima",
      "periods": ["roman", "byzantine"],
      "periodText": {
        "ru": "Рим и Византия",
        "en": "Roman and Byzantine"
      },
      "desc": {
        "ru": "Арки у пляжа — только один участок водовода. В Кесарии не было своих источников, и воду в город вели с северо-востока. Со временем к первому каналу добавили ещё два.",
        "en": "The arches by the beach were just one stretch of the aqueduct. Water came from springs northeast of Caesarea. Two more channels were added over time."
      },
      "highlight": {
        "ru": "Как город получал воду",
        "en": "How water reached the city"
      },
      "detail": {
        "ru": "На карте отмечен участок у моря. В публикации Управления древностей описан другой участок того же водовода, в Нахаль-Ада.",
        "en": "The pin marks the coastal section. The archaeological report concerns another section of the same system at Nahal ‘Ada."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:PikiWiki_Israel_27927_Aquaduct_in_Caesarea_Beach.JPG",
        "author": "Dr. Avishai Teicher",
        "license": "CC BY 2.5",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.5/"
      },
      "locator": {
        "url": "https://vici.org/vici/11978?lang=en",
        "catalog": "Vici",
        "number": "11978",
        "contributors": ["Voorburg, R.J.J.", "p. jeffries"]
      },
      "accessKind": "outside",
      "references": [
        ["unesco", ""],
        ["water", "2007"]
      ]
    },
    {
      "id": "caesarea-birds-mosaic",
      "name": {
        "ru": "Вилла «Птичьей мозаики»",
        "en": "Birds Mosaic Mansion",
        "he": "פסיפס הציפורים"
      },
      "aliases": [
        "птицы",
        "мозаика птиц",
        "פסיפס הציפורים"
      ],
      "coords": [32.50701, 34.903],
      "parent": "caesarea-maritima",
      "periods": [
        "byzantine"
      ],
      "periodText": {
        "ru": "Византийская эпоха",
        "en": "Byzantine period"
      },
      "desc": {
        "ru": "В центре загородной виллы был двор с мозаичным полом. В его основной части 120 круглых медальонов, в каждом изображена птица.",
        "en": "The courtyard of a villa outside the city walls had a mosaic floor. Its central field contains 120 round medallions, each depicting a bird."
      },
      "highlight": {
        "ru": "Сто двадцать птиц во дворе виллы",
        "en": "A courtyard of 120 birds"
      },
      "detail": {
        "ru": "Метка стоит внутри контура памятника. На рисунке 173 у Патрича видны мозаики двора и портиков.",
        "en": "The pin represents the mapped extent of the site. Patrich’s figure 173 shows mosaics in the courtyard and porticoes."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:The_birds_mosaic_%28Caesarea%29_2014_D.jpg",
        "author": "Assayas",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"
      },
      "locator": {
        "url": "https://www.openstreetmap.org/way/318663938",
        "catalog": "© OpenStreetMap contributors · ODbL",
        "number": "W318663938"
      },
      "accessKind": "outside",
      "references": [
        ["cdc", ""],
        ["birds", "173"]
      ]
    },
    {
      "id": "caesarea-synagogue",
      "name": {
        "ru": "Древняя синагога Кесарии",
        "en": "Ancient synagogue of Caesarea",
        "he": "בית הכנסת העתיק"
      },
      "aliases": [
        "менора",
        "меноры",
        "synagogue"
      ],
      "coords": [32.50601, 34.89255],
      "parent": "caesarea-maritima",
      "periods": [
        "byzantine"
      ],
      "periodText": {
        "ru": "IV–V века н. э.",
        "en": "Fourth–fifth centuries CE"
      },
      "desc": {
        "ru": "К северу от старого порта стояла синагога. В молитвенном зале нашли колонны с изображениями меноры. На мозаичном полу сохранилось греческое посвящение жертвователя.",
        "en": "North of the harbour, archaeologists found columns carved with menorahs in a synagogue. A Greek mosaic inscription commemorates a donor."
      },
      "highlight": {
        "ru": "Меноры в камне и мозаике",
        "en": "Menorahs carved in stone"
      },
      "detail": {
        "ru": "На общем плане № 20. На фотографии фрагмент мозаики с греческой надписью о даре Юлия.",
        "en": "Site 20 on the general plan. The photograph shows a Greek inscription recording a donation by Julius."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Caesarea_synagogue_Julius_inscription.jpg",
        "author": "Echo713",
        "license": "CC0 1.0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/"
      },
      "locator": {
        "url": "https://www.openstreetmap.org/node/4796874989",
        "catalog": "© OpenStreetMap contributors · ODbL",
        "number": "N4796874989"
      },
      "accessKind": "park",
      "references": [
        ["plan", "№ 20", 2],
        ["syn", ""]
      ]
    },
    {
      "id": "caesarea-public-baths",
      "name": {
        "ru": "Общественные термы",
        "en": "Public bathhouse",
        "he": "בית המרחץ הציבורי"
      },
      "aliases": [
        "баня",
        "бани",
        "термы",
        "baths",
        "купальня"
      ],
      "coords": [32.499033, 34.890983],
      "parent": "caesarea-maritima",
      "periods": [
        "byzantine"
      ],
      "periodText": {
        "ru": "V век н. э.",
        "en": "Fifth century CE"
      },
      "desc": {
        "ru": "Часть общественных терм V века построили прямо над зрительскими местами приморского ипподрома. Горячая баня находилась в западном крыле, холодная — в восточном.",
        "en": "Part of the public bathhouse was built over the seats of the seaside hippodrome. The hot bath lay in the western wing and the cold bath in the east."
      },
      "highlight": {
        "ru": "Баня на трибунах ипподрома",
        "en": "A bathhouse above the stands"
      },
      "detail": {
        "ru": "На плане № 8. Метка у информационного стенда напротив терм. Отдельные бани дворца расположены севернее.",
        "en": "Site 8. The pin is at the interpretive panel opposite the baths. The separate palace baths lie farther north."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:Caesarea_bathhouse.jpg",
        "author": "Ilush3042",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
      },
      "locator": {
        "url": "https://www.hmdb.org/m.asp?m=166214",
        "catalog": "HMDB",
        "number": "166214"
      },
      "related": "caesarea-governor-baths",
      "accessKind": "park",
      "references": [
        ["plan", "№ 8", 2]
      ]
    },
    {
      "id": "caesarea-governor-baths",
      "name": {
        "ru": "Бани дворца наместника",
        "en": "Governor’s palace baths",
        "he": "בית המרחץ בארמון המושל"
      },
      "aliases": [
        "дворец наместника",
        "баня",
        "термы",
        "governor"
      ],
      "coords": [32.5004, 34.89105],
      "parent": "caesarea-maritima",
      "periods": [
        "byzantine"
      ],
      "periodText": {
        "ru": "Византийская эпоха",
        "en": "Byzantine period"
      },
      "desc": {
        "ru": "У южной стены города крестоносцев сохранились бани частного крыла дворца. В остальном комплексе располагались залы для судебных дел и сбора налогов.",
        "en": "Beside the southern Crusader wall, baths survive from the private wing of the governor’s residence. The larger complex housed courtrooms and tax offices."
      },
      "highlight": {
        "ru": "Личные покои наместника",
        "en": "The governor’s private quarters"
      },
      "detail": {
        "ru": "Часть комплекса № 9. Метка у стенда о дворцовых банях. Общественные термы у ипподрома обозначены на плане отдельно.",
        "en": "Part of complex 9. The marker is at the palace baths panel. The public bathhouse near the hippodrome has a separate map number."
      },
      "photo": {
        "url": "https://commons.wikimedia.org/wiki/File:The_governor%27s_palace_baths_at_Caesarea.jpg",
        "author": "Mohammad Hijjawi",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"
      },
      "locator": {
        "url": "https://www.hmdb.org/m.asp?m=136543",
        "catalog": "HMDB",
        "number": "136543"
      },
      "related": "caesarea-public-baths",
      "accessKind": "park",
      "references": [
        ["plan", "§ 9", 2]
      ]
    }
  ]
};
