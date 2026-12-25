// Coastal Sharon south of Caesarea. Coordinates are WGS84 [lat, lon].
// IAA grid references are [E,N] in EPSG:2039. See research/israel/IL-03.md.
const IL_SHARON = {
  sources: {
    "appark": {
      "title": {
        "ru": "Парк Аполлония · памятники и посещение",
        "en": "Apollonia National Park · sights and visiting"
      },
      "url": "https://en.parks.org.il/reserve-park/apollonia-national-park-tel-arsuf/",
      "access": "web"
    },
    "ceap": {
      "title": {
        "ru": "Крепости крестоносцев · ЮНЕСКО",
        "en": "Crusader fortresses · UNESCO"
      },
      "url": "https://whc.unesco.org/en/tentativelists/1491/",
      "access": "web"
    },
    "rish1": {
      "title": {
        "ru": "Нахаль-Ришпон · план и керамика",
        "en": "Nahal Rishpon · plan and ceramics"
      },
      "url": "https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=1342&print=all",
      "access": "web",
      "citation": "I. Milevski, Naḥal Rishpon, Hadashot Arkheologiyot 122 (2010), A-5205, figs. 1–6."
    },
    "tpolm": {
      "title": {
        "ru": "Маршрут INPA по долине Полега",
        "en": "INPA · Poleg valley trail"
      },
      "url": "https://www.parks.org.il/trip/poleg/",
      "access": "web"
    },
    "pola": {
      "title": {
        "ru": "Заповедник Удим · управление парков",
        "en": "Udim Nature Reserve · park authority"
      },
      "url": "https://www.parks.org.il/reserve-park/%D7%A9%D7%9E%D7%95%D7%A8%D7%AA-%D7%98%D7%91%D7%A2-%D7%A9%D7%A2%D7%A8-%D7%A4%D7%95%D7%9C%D7%92/",
      "access": "web"
    },
    "lpole2": {
      "title": {
        "ru": "Тель-Полег · археологическая карта",
        "en": "Tel Poleg · archaeological map"
      },
      "url": "https://biblical-archaeology.org/en/locations/%D7%AA%D7%9C-%D7%A4%D7%95%D7%9C%D7%92/",
      "access": "web"
    },
    "nvil": {
      "title": {
        "ru": "Городской архив Нетании · фотографии раскопок",
        "en": "Netanya heritage archive · excavation photos"
      },
      "url": "https://moreshet.netanya.muni.il/sites/sitepage/?itemId=1232",
      "access": "web"
    },
    "nvilnews": {
      "title": {
        "ru": "Репортаж с раскопок · 2004",
        "en": "Excavation coverage · 2004"
      },
      "url": "https://www.inn.co.il/news/73745",
      "access": "web"
    },
    "lnet2": {
      "title": {
        "ru": "Агам-3 · план и находки",
        "en": "Agam 3 · site plan and finds"
      },
      "url": "https://hadashot.iaa.org.il/report_detail_eng.aspx?id=9571&mag_id=121",
      "access": "web",
      "citation": "Y. Yekutieli & I. Akus, Netanya, Hadashot Arkheologiyot 126 (2014), B-118/1998."
    },
    "lnord": {
      "title": {
        "ru": "Байярат Ханун · план усадьбы",
        "en": "Bayyarat Hannun · estate plan"
      },
      "url": "https://hadashot.iaa.org.il/Report_Detail.aspx?id=779&mag_id=114",
      "access": "web",
      "citation": "A. Bushnino, Netanya, Hadashot Arkheologiyot 120 (2008), A-4651."
    },
    "nymosa": {
      "title": {
        "ru": "Городской путеводитель · Яд ле-Баним",
        "en": "Netanya visitor guide · Yad LaBanim"
      },
      "url": "https://gonetanya.com/11-yad-labanim/?lang=en",
      "access": "web"
    },
    "stmosa": {
      "title": {
        "ru": "Фото мозаики и пояснительной таблички",
        "en": "Mosaic and museum sign · photographs"
      },
      "url": "https://www.streetsigns.co.il/signDetails.asp?lng=1&s=9002",
      "access": "web"
    },
    "lnet": {
      "title": {
        "ru": "Умм-Халид · планы раскопов",
        "en": "Umm Khalid · excavation plans"
      },
      "url": "https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1135&mag_id=115",
      "access": "web",
      "citation": "U. ‘Ad, Netanya, Hadashot Arkheologiyot 121 (2009), A-5210, figs. 1–4."
    },
    "numm": {
      "title": {
        "ru": "Умм-Халид · городской архив",
        "en": "Umm Khalid · municipal archive"
      },
      "url": "https://moreshet.netanya.muni.il/sites/sitepage/?itemId=1166",
      "access": "web"
    },
    "lupp": {
      "title": {
        "ru": "Якоря · фотографии и чертежи",
        "en": "Anchors · photographs and drawings"
      },
      "url": "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=2024&mag_id=119",
      "access": "web",
      "citation": "J. Sharvit, Netanya, Underwater Survey, Hadashot Arkheologiyot 124 (2012), A-4690."
    },
    "nhef": {
      "title": {
        "ru": "Тель-Ифшар · страница отчёта",
        "en": "Tel Ifshar · report page"
      },
      "url": "https://hadashot.iaa.org.il/report_detail_eng.aspx?id=26101&mag_id=133",
      "access": "web",
      "citation": "E. Yannai, Tel Ifshar (East), Hadashot Arkheologiyot 133 (2021), A-2084."
    },
    "samres": {
      "title": {
        "ru": "Путь вдоль ручья Александр · INPA",
        "en": "Alexander Stream trail · INPA"
      },
      "url": "https://www.parks.org.il/trip/khirbet-samra/",
      "access": "web"
    },
    "bmik": {
      "title": {
        "ru": "Архив долины Хефер · древняя гавань",
        "en": "Emek Hefer council · ancient harbour"
      },
      "url": "https://www.hefer.org.il/%D7%A0%D7%AA%D7%95%D7%A0%D7%99%D7%9D-%D7%94%D7%99%D7%A1%D7%98%D7%95%D7%A8%D7%99%D7%99%D7%9D/",
      "access": "web"
    },
    "gbrief": {
      "title": {
        "ru": "Фотографии побережья Михморета",
        "en": "Mikhmoret coast · photographs"
      },
      "url": "https://tarbuyotolami.com/en/pilgrimage-from-olga-to-jaffa/",
      "access": "web"
    },
    "ngad": {
      "title": {
        "ru": "Тель-Гадор · план и датировка",
        "en": "Tel Gador · plan and dating"
      },
      "url": "https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=25459&print=nopic",
      "access": "web",
      "citation": "O. Barkai & A. Ratzlaff, Tel Gador, Hadashot Arkheologiyot 130 (2018), S-588/2015, S-645/2016."
    },
    "gcoast": {
      "title": {
        "ru": "Побережье Гдор · управление парков",
        "en": "Gedor coast · park authority"
      },
      "url": "https://www.parks.org.il/reserve-park/gdor",
      "access": "web"
    },
    "lzera": {
      "title": {
        "ru": "Тель-Зерор · отчёт раскопок",
        "en": "Tel Zeror · field report"
      },
      "url": "https://publications.iaa.org.il/favissa/326/",
      "access": "web",
      "citation": "R. Badhi, Tel Zeror, IAA Favissa, A-1770/1991."
    },
    "nzer": {
      "title": {
        "ru": "Тель-Зерор · слои поселения",
        "en": "Tel Zeror · occupation layers"
      },
      "url": "https://en.wikipedia.org/wiki/Tel_Zeror",
      "access": "web"
    },
    "zphoto": {
      "title": {
        "ru": "Архивное фото · Национальная библиотека Израиля",
        "en": "Archive photograph · National Library of Israel"
      },
      "url": "https://www.nli.org.il/he/images/NNL_ARCHIVE_AL997009857807805171/NLI",
      "access": "web"
    },
    "hefzi": {
      "title": {
        "ru": "Хефциба · совет по сохранению памятников",
        "en": "Heftziba · Council for Conservation of Heritage Sites"
      },
      "url": "https://www.shimur.org/sites/%D7%97%D7%95%D7%95%D7%AA-%D7%97%D7%A4%D7%A6%D7%99%D7%91%D7%94/",
      "access": "web"
    },
    "ifsharPlan": {
      "title": {
        "ru": "Винодельня · фото на с. 18 из 31",
        "en": "Winepress · photo on p. 18 of 31"
      },
      "url": "https://hadashot.iaa.org.il/images/Tel%20Ifshar-main-2084-hangasha.pdf",
      "access": "pdf"
    },
    "gateStory": {
      "title": {
        "ru": "Шаар-Полег · версия о расширении рва",
        "en": "Poleg Gate · proposed widening of the ditch"
      },
      "url": "https://menahem-lurie.com/",
      "access": "web"
    }
  },
  places: [
    {
      section: "apollonia",
      id: "apollonia-arsuf",
      name: {"ru":"Аполлония — Арсуф","en":"Apollonia–Arsuf","he":"אפולוניה – ארסוף"},
      aliases: ["аполлония","аполония","апполония","апполлония","арсуф","арсур","apollonia","arsuf","arsur","הרצליה","Герцлия","אפולוניה","ארסוף"],
      coords: [32.19504,34.80652],
      periods: ["byzantine","babylonian-persian","hellenistic","roman","early-islamic","medieval"],
      periodText: {"ru":"Персидский период — XIII век","en":"Persian period to the 13th century"},
      highlight: {"ru":"От стекольных печей к морской крепости","en":"From glass furnaces to a coastal fortress"},
      desc: {"ru":"Южнее цитадели на морском обрыве стояла римская вилла. В византийском городе варили стекло. У входа в парк можно увидеть печь VI века, одну из двенадцати обнаруженных в округе.","en":"A Roman villa stood on the cliff south of the citadel. Glassmakers later worked in the Byzantine town. The sixth-century furnace near the park entrance is one of twelve found in the area."},
      detail: {"ru":"После обжига стенки печи разбирали, чтобы извлечь стекло. Городской ров проходил отдельно от рва вокруг цитадели.","en":"The furnace was dismantled after each firing to extract the glass. The city ditch was separate from the moat around the citadel."},
      references: [["appark",""],["ceap",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Apollonia_view_to_the_sea.jpg","author":"Dor Yom Tov","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},
      locator: {"catalog":"Mapcarta","number":"12932486","url":"https://mapcarta.com/12932486"},
      accessKind: "apPark",
      tentative: 1491
    },
    {
      section: "apollonia",
      id: "apollonia-roman-villa",
      name: {"ru":"Аполлония · римская вилла","en":"Apollonia · Roman villa","he":"הווילה הרומית"},
      aliases: ["villa maritima","вилла"],
      coords: [32.1922,34.80659],
      periods: ["roman"],
      periodText: {"ru":"I — начало II века н. э.","en":"First to early second century CE"},
      highlight: {"ru":"Дом на приморской террасе","en":"A house on the seaward terrace"},
      desc: {"ru":"С нижней тропы видна вилла с внутренним двором. Парк датирует дом I веком и связывает его гибель с землетрясением 118 года.","en":"The lower trail passes a villa with a central courtyard. The park dates the residence to the first century CE and attributes its destruction to the earthquake of 118."},
      detail: {"ru":"Часть здания нашли в начале 1980-х. Основной план открылся при раскопках 1998 года. Здесь отмечен контур виллы к югу от крепости.","en":"A small section was excavated in the early 1980s. The 1998 excavations revealed the main plan. The marker follows the villa footprint south of the fort."},
      references: [["appark",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Apollonia-Arsuf_%28Roman_Villa%29_Raquel_Rech_1999.jpg","author":"Raquelmrech","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"W685115761","url":"https://mapcarta.com/W685115761"},
      accessKind: "apPark",
      parent: "apollonia-arsuf",
      tentative: 1491
    },
    {
      section: "apollonia",
      id: "arsuf-citadel",
      name: {"ru":"Цитадель Арсуфа","en":"Arsuf citadel","he":"מבצר ארסוף"},
      aliases: ["крепость","замок","госпитальеры","castle"],
      coords: [32.19523,34.80661],
      periods: ["medieval"],
      periodText: {"ru":"1241–1265","en":"1241–1265"},
      highlight: {"ru":"Крепость над маленькой гаванью","en":"A fortress above a small anchorage"},
      desc: {"ru":"У подножия обрыва видна небольшая бухта, где могли швартоваться суда. С суши к крепости подходили через ров.","en":"Below the cliff lay a small anchorage for vessels. A moat guarded the approach from the land."},
      detail: {"ru":"Крепость построили в 1241 году. В 1261 году город и цитадель перешли к госпитальерам. В 1265 году их взял султан Бейбарс.","en":"Built in 1241, the citadel passed to the Hospitallers with the town in 1261. Sultan Baybars captured both in 1265."},
      references: [["appark",""],["ceap",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Arsuf_fortress_2.JPG","author":"אסף.צ","license":"Public domain","licenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"W685115758","url":"https://mapcarta.com/W685115758"},
      accessKind: "apPark",
      parent: "apollonia-arsuf",
      tentative: 1491
    },
    {
      section: "apollonia",
      id: "arsuf-east-gate",
      name: {"ru":"Восточные ворота Арсуфа","en":"Eastern gate of Arsuf","he":"שער העיר הצלבנית ארסוף"},
      aliases: ["ворота","gate"],
      coords: [32.19316,34.80811],
      periods: ["medieval"],
      periodText: {"ru":"Эпоха крестоносцев","en":"Crusader period"},
      highlight: {"ru":"Граница средневекового города","en":"The edge of the medieval town"},
      desc: {"ru":"Восточные ворота отмечают сухопутный въезд в город. Для сравнения в парке можно увидеть раскрытый участок рва с южной стороны.","en":"The gate marks the landward entrance to the town. The exposed southern city ditch can be seen within the park."},
      detail: {"ru":"Ворота исследовали в 1996 году, южную часть городского рва — в 1998-м. Фотография показывает парк в целом.","en":"The gate was excavated in 1996 and the southern city ditch in 1998. The image shows the wider park."},
      references: [["appark",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:PikiWiki_Israel_55917_apollonia_-_arsuf.jpg","author":"Ariel Manor","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5/","label":{"ru":"Парк Аполлония","en":"Apollonia National Park"}},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"N11937352830","url":"https://mapcarta.com/N11937352830"},
      accessKind: "restricted",
      parent: "apollonia-arsuf"
    },
    {
      section: "poleg",
      id: "nahal-rishpon",
      name: {"ru":"Нахаль-Ришпон · раскоп в саду","en":"Nahal Rishpon · orchard excavation","he":"נחל רשפון"},
      aliases: ["решпон","шфаим","шфаимский","shefayim","rishpon","שפיים"],
      coords: [32.22202,34.844542],
      periods: ["roman","hellenistic","babylonian-persian"],
      periodText: {"ru":"Персидский период — II век н. э.","en":"Persian period to the second century CE"},
      highlight: {"ru":"Комната у русла Ришпона","en":"A room beside Nahal Rishpon"},
      desc: {"ru":"В саду кибуца Шфаим археологи раскрыли фундаменты трёх стен. По остаткам комнаты её размеры составляли не менее трёх на четыре метра. Внутри нашли обломки кухонной посуды и сосудов для хранения.","en":"Three foundation walls in a Shefayim orchard defined a room at least three by four metres across. It contained fragments of cooking pots and storage vessels."},
      detail: {"ru":"В комнате L116 преобладала римская керамика. Более ранний слой содержал персидские и эллинистические черепки. План помещения приведён на рис. 3.","en":"Room L116 contained mostly Roman pottery. The earlier layer yielded Persian and Hellenistic sherds. Figure 3 shows the room plan."},
      references: [["rish1","3–6"]],
      locator: {"catalog":"IAA","number":"A-5205","url":"https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=1342&print=all","grid":[185530,680995]},
      accessKind: "excavation",
      media: "rish1",
      approx: true
    },
    {
      section: "poleg",
      id: "tel-poleg",
      name: {"ru":"Тель-Полег","en":"Tel Poleg","he":"תל פולג"},
      aliases: ["удим","udim"],
      coords: [32.25831,34.84031],
      periods: ["bronze-middle","iron-ii","babylonian-persian"],
      periodText: {"ru":"Средняя бронза, железный век II и персидское время","en":"Middle Bronze Age, Iron Age II and Persian period"},
      highlight: {"ru":"Холм над проходом к морю","en":"A mound overlooking the passage to the sea"},
      desc: {"ru":"Остатки укреплённого поселения занимают гребень из куркара, местного песчаника. С северной стороны скалу прорезает глубокая выемка.","en":"A fortified settlement stood on the kurkar sandstone ridge. A deep cutting crosses the rock on its north side."},
      detail: {"ru":"Стена из сырцового кирпича достигала толщины 2,7 м. Поселение железного века уже не имело укреплений. Каменоломня уничтожила большую часть холма. Ориентир дан к югу от прохода.","en":"The mudbrick wall was 2.7 m thick. The later Iron Age settlement was unfortified. Quarrying destroyed much of the mound. The marker is a reference point south of the pass."},
      references: [["pola",""],["tpolm",""],["lpole2",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Poleg005.jpg","author":"Ori~","license":"Attribution","licenseUrl":"https://commons.wikimedia.org/wiki/File:Poleg005.jpg","label":{"ru":"Заповедник Шаар-Полег","en":"Sha’ar Poleg reserve"}},
      locator: {"catalog":"Wikidata","number":"Q26764660","url":"https://www.wikidata.org/wiki/Q26764660"},
      accessKind: "trail",
      related: "poleg-cut",
      approx: true
    },
    {
      section: "poleg",
      id: "poleg-cut",
      name: {"ru":"Ворота Полега","en":"Poleg rock cut","he":"שער פולג"},
      aliases: ["шаар полег","sha'ar poleg"],
      coords: [32.25918,34.84044],
      periods: ["roman","bronze-middle"],
      periodText: {"ru":"Бронзовый век и римское время","en":"Bronze Age and Roman period"},
      highlight: {"ru":"Как ров превратился в русло","en":"From ditch to watercourse"},
      desc: {"ru":"В узком проходе хорошо видно, как прорезали гряду песчаника. По нему вода из низин Шарона уходит к морю.","en":"The passage exposes the cross-section of the sandstone ridge. It drains the Sharon lowlands towards the sea."},
      detail: {"ru":"По одной из версий, на месте прохода сначала был защитный ров, а в римскую эпоху его расширили для стока воды. Управление парков приводит местное название «Римские ворота». Точная дата прореза остаётся спорной.","en":"One interpretation sees a defensive ditch later enlarged in the Roman period for drainage. The parks authority gives the local name ‘Roman Gate’. The date of the original cutting remains uncertain."},
      references: [["tpolm",""],["pola",""],["gateStory",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Poleg007.jpg","author":"Ori~","license":"Attribution","licenseUrl":"https://commons.wikimedia.org/wiki/File:Poleg007.jpg","label":{"ru":"Проход в гряде куркара","en":"The cut through the kurkar ridge"}},
      locator: {"catalog":"Amud Anan","number":"P286586","url":"https://amudanan.co.il/w/P286586"},
      accessKind: "trail",
      related: "tel-poleg",
      overview: "tel-poleg"
    },
    {
      section: "netanya",
      id: "kiryat-nordau",
      name: {"ru":"Кирьят-Нордау · мозаичные полы","en":"Kiryat Nordau · mosaic floors","he":"קריית נורדאו"},
      aliases: ["вилла","кириат нордау","кирьят нордау","villa","kiryat nordau"],
      coords: [32.28686,34.85945],
      periods: ["byzantine"],
      periodText: {"ru":"VI–VII вв.","en":"6th–7th centuries"},
      highlight: {"ru":"Две комнаты с разными узорами","en":"Two rooms, two patterns"},
      desc: {"ru":"На южном полу выложены геометрические фигуры, на северном — растительный орнамент. Городской архив описывает находку как византийскую виллу.","en":"The southern floor had geometric motifs and the northern one a floral design. The city archive describes the find as a Byzantine villa."},
      detail: {"ru":"Ориентир — мост ха-Шалом в районе работ. Публичные материалы не позволяют уверенно отождествить эти комнаты с мозаикой из сада Яд ле-Баним. В саду её связывают с церковью.","en":"HaShalom Bridge marks the general area of the works. Public sources do not securely identify these rooms with the mosaic in Yad LaBanim Garden, where the label mentions a church."},
      references: [["nvil",""],["nvilnews",""]],
      locator: {"catalog":"HaShalom Bridge","number":"Netanya","url":"https://vymaps.com/IL/HaShalom-Bridge-367206/"},
      accessKind: "area",
      approx: true,
      media: "nvil",
      related: "netanya-mosaic"
    },
    {
      section: "netanya",
      id: "netanya-agam-3",
      name: {"ru":"Агам-3 · римское поселение","en":"Agam 3 · Roman settlement","he":"נתניה אגם 3"},
      aliases: ["агамим","agamim"],
      coords: [32.288604,34.8567],
      periods: ["roman"],
      periodText: {"ru":"Римское время","en":"Roman period"},
      highlight: {"ru":"Между двумя грядами песчаника","en":"Between two sandstone ridges"},
      desc: {"ru":"У сезонного водоёма раскопки выявили остатки застройки. На плане можно разглядеть, как стены ложатся на узкую полосу между грядами.","en":"Excavations by a seasonal pool revealed building remains. The plan shows their position between the two ridges."},
      detail: {"ru":"В квадрате S33 на скале сохранился один ряд фундамента шириной 60 см. Точка соответствует середине диапазона координат отчёта о раскопках 1998 года.","en":"In square S33, one course of a 60 cm wide foundation survived on bedrock. The marker represents the midpoint of the grid range for the 1998 excavation."},
      references: [["lnet2",""]],
      locator: {"catalog":"IAA","number":"B-118/1998","url":"https://hadashot.iaa.org.il/report_detail_eng.aspx?id=9571&mag_id=121","grid":[186700,688375]},
      accessKind: "excavation",
      approx: true,
      media: "lnet2"
    },
    {
      section: "netanya",
      id: "bayyarat-hannun",
      name: {"ru":"Байярат-Ханун · усадьба","en":"Bayyarat Hannun · farmstead","he":"ביארת חנון"},
      aliases: ["ханун","биарат ханун","стадион","stadium"],
      coords: [32.29381,34.86319],
      periods: ["ottoman"],
      periodText: {"ru":"XIX век","en":"19th century"},
      highlight: {"ru":"Дом и двор у стадиона","en":"A courtyard by the stadium"},
      desc: {"ru":"Сельская усадьба с постройками вокруг двора напоминает о садах Шарона до появления современных кварталов Нетании.","en":"The farm buildings around a courtyard recall the orchards that preceded modern Netanya."},
      detail: {"ru":"В 2005 году перед строительством стадиона археологи вскрыли ещё несколько стен к северу от усадьбы. Метка показывает сохранившийся комплекс.","en":"Work ahead of stadium construction in 2005 exposed additional walls north of the farmstead. The marker identifies the surviving complex."},
      references: [["lnord",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:%D7%91%D7%99%D7%90%D7%A8%D7%AA_%D7%97%D7%A0%D7%95%D7%9F-%D7%A0%D7%AA%D7%A0%D7%99%D7%94.jpg","author":"Limor Noah","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"W1299696823","url":"https://mapcarta.com/W1299696823"},
      accessKind: "unknown"
    },
    {
      section: "netanya",
      id: "netanya-mosaic",
      name: {"ru":"Яд ле-Баним · мозаика","en":"Yad LaBanim · mosaic","he":"גן יד לבנים"},
      aliases: ["плющ","церковь","яд лебаним","yad labanim","church"],
      coords: [32.30188,34.84415],
      periods: ["byzantine"],
      periodText: {"ru":"VI век","en":"6th century"},
      highlight: {"ru":"Листья плюща на полу церкви","en":"Ivy leaves on a church floor"},
      desc: {"ru":"В северной части сада выставлен мозаичный пол, перенесённый из Кирьят-Нордау. Обратите внимание на узор из листьев плюща.","en":"The northern part of the garden displays a floor moved here from Kiryat Nordau. Look for the pattern of ivy leaves."},
      detail: {"ru":"Табличка относит пол к нефу византийской церкви. Маркер показывает сад, где пол можно увидеть сегодня. Связь с двумя полами из сообщения о вилле пока не установлена.","en":"The plaque identifies a Byzantine church nave. The marker locates the garden where the floor is displayed. A connection to the two floors in the villa report is unproven."},
      references: [["nymosa",""],["stmosa",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Natania-yad-le-banim-666.jpg","author":"Bukvoed","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"W28071696","url":"https://mapcarta.com/W28071696"},
      accessKind: "display",
      related: "kiryat-nordau",
      approx: true
    },
    {
      section: "netanya",
      id: "netanya-iron-anchors",
      name: {"ru":"Нетания · железные якоря","en":"Carmel Hotel · iron anchors","he":"עוגני ברזל מול מלון כרמל"},
      aliases: ["отель кармель","подводная археология","underwater","carmel"],
      coords: [32.314582,34.843114],
      periods: ["byzantine","early-islamic"],
      periodText: {"ru":"Византийская и раннеисламская традиции","en":"Byzantine and Early Islamic anchor forms"},
      highlight: {"ru":"Три якоря в форме T и два в форме Y","en":"Three T-shaped and two Y-shaped anchors"},
      desc: {"ru":"У подножия отеля «Кармель» исследователи описали пять железных якорей. На рисунке 4 видна разница между двумя формами. Для изучения подняли по одному якорю каждого типа.","en":"A survey off the Carmel Hotel documented five iron anchors. Figure 4 shows the two different shapes. One example of each type was recovered for study."},
      detail: {"ru":"Ни у одного якоря не сохранился шток. Автор допускает, что это были запасные якоря. Указан центр южного участка разведки 2006 года. Типология даёт общий диапазон дат.","en":"None retained its stock. The author suggests these could have been spare anchors. The marker gives the centre of the southern survey sector in 2006. Typology provides a broad date range."},
      references: [["lupp","4"]],
      locator: {"catalog":"IAA","number":"A-4690 · T / Y","url":"https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=2024&mag_id=119","grid":[185430,691260]},
      accessKind: "sea",
      approx: true,
      media: "lupp",
      related: "netanya-anchors"
    },
    {
      section: "netanya",
      id: "netanya-anchors",
      name: {"ru":"Нетания · каменные якоря","en":"Netanya · stone anchors","he":"נתניה עוגנים"},
      aliases: ["подводная археология","underwater"],
      coords: [32.324416,34.844881],
      periods: ["byzantine","early-islamic"],
      periodText: {"ru":"Византийский и раннеисламский периоды","en":"Byzantine and Early Islamic periods"},
      highlight: {"ru":"Пять каменных якорей и диск","en":"Five stone anchors and a disc"},
      desc: {"ru":"Во время подводной разведки 2006 года нашли пять каменных якорей и диск. На одном якоре остался след ржавчины от соприкосновения с железным.","en":"The 2006 underwater survey found five stone anchors and a disc. One anchor bore rust from contact with an iron anchor."},
      detail: {"ru":"Метка показывает середину обследованного участка. Периоды относятся к материалам разведки в целом. Точная дата каждого каменного якоря неизвестна.","en":"The marker represents the centre of the survey area. Periods refer to the assemblage as a whole. Individual stone anchors are not closely dated."},
      references: [["lupp",""]],
      locator: {"catalog":"IAA","number":"A-4690","url":"https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=2024&mag_id=119","grid":[185600,692350]},
      accessKind: "sea",
      approx: true,
      media: "lupp",
      related: "netanya-iron-anchors"
    },
    {
      section: "netanya",
      id: "umm-khalid",
      name: {"ru":"Умм-Халид · крепость","en":"Umm Khalid · fortress","he":"אום ח'אלד"},
      aliases: ["ум халед","умм халед","умм халид","umm khaled"],
      coords: [32.32918,34.86549],
      periods: ["medieval","ottoman"],
      periodText: {"ru":"Средневековье или османская эпоха","en":"Medieval or Ottoman period"},
      highlight: {"ru":"Крепость на гребне над городом","en":"A fort on the ridge above town"},
      desc: {"ru":"Юго-восточная башня крепости сохранилась на высоту более пяти метров. На том же гребне, чуть севернее, раскопали остатки здания с римскими фресками.","en":"The fort’s southeast tower survives to a height of over five metres. Just to the north on the same ridge, excavators found a building with Roman frescoes."},
      detail: {"ru":"В городских материалах фигурируют крестоносцы. Археологический отчёт рассматривает и более позднюю, мамлюкскую или османскую датировку крепости. Ранние слои относятся к соседним раскопам.","en":"City sources mention the Crusaders. The excavation report also considers a later Mamluk or Ottoman date for the fort. Earlier layers belong to nearby trenches."},
      references: [["lnet",""],["numm",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:Umm_Khalid_Castle.jpg","author":"Dr. Avishai Teicher (Avi1111)","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"W1299696828","url":"https://mapcarta.com/W1299696828"},
      accessKind: "unknown",
      related: "umm-khalid-roman-villa"
    },
    {
      section: "netanya",
      id: "umm-khalid-roman-villa",
      name: {"ru":"Умм-Халид · вероятная римская вилла","en":"Umm Khalid · probable Roman villa","he":"אום ח'אלד · מבנה רומי"},
      aliases: ["умм халед","ум халед","вилла","фрески","umm khaled","frescoes"],
      coords: [32.329432,34.865146],
      periods: ["roman","byzantine","early-islamic"],
      periodText: {"ru":"I–III вв. н. э. · поздние слои VI–VIII вв.","en":"1st–3rd centuries CE · later layers in the 6th–8th centuries"},
      highlight: {"ru":"Красная, коричневая, лазурная и зелёная краска","en":"Red, brown, blue and green paint"},
      desc: {"ru":"К северу от крепости нашли обломки четырёхцветных фресок и основание стены шириной более 80 см. Судя по качеству росписи и кладки, археолог Узи Ад считал здание римской виллой.","en":"North of the fort, excavators found painted plaster in four colours and a wall foundation over 80 cm wide. The masonry and frescoes led archaeologist Uzi ‘Ad to suggest a Roman villa."},
      detail: {"ru":"В квадрате 3 стену W27 датируют I веком. Роспись нашли в засыпке L139 и обвале L138. План здания целиком не раскрыт. Над обвалом сохранился пол VI–VII веков. Координаты относятся ко всему раскопу 2007 года.","en":"In Square 3, wall W27 dates to the first century. Fresco fragments came from fill L139 and collapse L138. The full plan is unknown. A sixth–seventh-century floor overlay the collapse. Coordinates cover the 2007 excavation."},
      references: [["lnet","W27 · L138–139"]],
      locator: {"catalog":"IAA","number":"A-5210","url":"https://hadashot.iaa.org.il/report_detail_eng.aspx?id=1135&mag_id=115","grid":[187510,692900]},
      accessKind: "excavation",
      related: "umm-khalid",
      overview: "umm-khalid",
      media: "lnet",
      approx: true,
      villa: true
    },
    {
      section: "hefer",
      id: "tel-ifshar",
      name: {"ru":"Тель-Ифшар · винодельня","en":"Tel Ifshar · winery","he":"תל חפר"},
      aliases: ["тель хефер","тель ифшар","tel hefer"],
      coords: [32.371642,34.907725],
      periods: ["byzantine","roman"],
      periodText: {"ru":"Римское и византийское время","en":"Roman and Byzantine periods"},
      highlight: {"ru":"Винодельня у края древнего холма","en":"A winery on the edge of the mound"},
      desc: {"ru":"На восточной окраине Тель-Ифшара, известного также как Тель-Хефер, найдены остатки зданий и винодельня.","en":"Buildings and a winepress were discovered on the eastern edge of Tel Ifshar, also called Tel Hefer."},
      detail: {"ru":"Площадка для давки винограда L583 имела форму квадрата со стороной 5,8 м. К востоку располагался сборный чан L584, с юга примыкали три малых пресса. Метка указывает на раскоп 1993–1994 годов у шоссе 4.","en":"The square treading floor L583 measured 5.8 m on each side. Collecting vat L584 was to the east, with three small presses on the south side of the floor. The pin marks the 1993–94 excavation by Highway 4."},
      references: [["nhef",""],["ifsharPlan","",18]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:105187_tel_hefer_-_emek_hefer_PikiWiki_Israel.jpg","author":"סתיו קונשטיק","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5/","label":{"ru":"Тель-Хефер","en":"Tel Hefer"}},
      locator: {"catalog":"IAA","number":"A-2084","url":"https://hadashot.iaa.org.il/report_detail_eng.aspx?id=26101&mag_id=133","grid":[191532,697569]},
      accessKind: "excavation"
    },
    {
      section: "hefer",
      id: "horvat-samara",
      name: {"ru":"Хорват-Самара","en":"Horvat Samara","he":"חורבת סמארה"},
      aliases: ["самара","нахаль александр","nahal alexander","samara"],
      coords: [32.39212,34.87774],
      periods: ["ottoman"],
      periodText: {"ru":"Конец XIX века","en":"Late 19th century"},
      highlight: {"ru":"Каменный дом над ручьём Александр","en":"Stone house above Nahal Alexander"},
      desc: {"ru":"На холме у ручья стоят развалины дома из куркара. Отсюда хорошо видно долину, по которой урожай арбузов везли к морю.","en":"A ruined kurkar house stands on a hill above the stream. It overlooks the valley once used to transport watermelons to the sea."},
      detail: {"ru":"По одной версии, здесь собирали пошлину с торговцев арбузами. По другой, здание было частью постоялого двора.","en":"One interpretation sees a customs post for the watermelon trade. Another suggests a building belonging to a caravanserai."},
      references: [["samres",""],["bmik",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:PikiWiki_Israel_376_Samara_%D7%97%D7%95%D7%A8%D7%91%D7%AA_%D7%A1%D7%9E%D7%A8%D7%94.jpg","author":"עמי בן עמרם","license":"Public domain","licenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"N1943280027","url":"https://mapcarta.com/N1943280027"},
      accessKind: "trail"
    },
    {
      section: "hefer",
      id: "tel-mikhmoret",
      name: {"ru":"Тель-Михморет · гавань","en":"Tel Mikhmoret · harbour","he":"תל מכמורת"},
      aliases: ["михморет","михморет порт","michmoret"],
      coords: [32.40165,34.86543],
      periods: ["babylonian-persian","iron-ii","hellenistic"],
      periodText: {"ru":"Железный век II — эллинизм","en":"Iron Age II to Hellenistic period"},
      highlight: {"ru":"Гавань до строительства Кесарии","en":"A harbour before Caesarea"},
      desc: {"ru":"Естественная бухта служила торговой гаванью особенно активно в персидское и эллинистическое время. Сегодня рядом морская школа Мевоот-Ям.","en":"This sheltered inlet was a busy trading harbour in the Persian and Hellenistic periods. Mevo’ot Yam maritime school is nearby."},
      detail: {"ru":"С появлением порта Ирода в Кесарии значение этой гавани уменьшилось. Более ранний памятник на побережье — Тель-Гирит севернее бухты.","en":"The harbour declined after Herod built the port of Caesarea. For an earlier coastal settlement see Tel Girit north of the bay."},
      references: [["bmik",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:112018_tel_mikhmoret_PikiWiki_Israel.jpg","author":"סתיו קונשטיק","license":"CC BY 2.5","licenseUrl":"https://creativecommons.org/licenses/by/2.5/"},
      locator: {"catalog":"Amud Anan","number":"P398217","url":"https://amudanan.co.il/w/P398217"},
      accessKind: "unknown",
      related: "tel-girit"
    },
    {
      section: "hefer",
      id: "tel-girit",
      name: {"ru":"Тель-Гирит","en":"Tel Girit","he":"תל גירית"},
      aliases: ["михморет","mikhmoret"],
      coords: [32.4102,34.86943],
      periods: ["bronze-late"],
      periodText: {"ru":"Поздний бронзовый век","en":"Late Bronze Age"},
      highlight: {"ru":"Раннее поселение у Михморета","en":"Early settlement by Mikhmoret"},
      desc: {"ru":"К северу от стоянки пляжа Михморет находится холм, который связывают с ранней морской торговлей на этом участке побережья.","en":"A mound north of the Mikhmoret beach car park is associated with early maritime trade on this stretch of coast."},
      detail: {"ru":"Это отдельное поселение поздней бронзы. Более поздняя гавань лежит к югу. Фотографии по ссылке показывают берег в целом.","en":"This Late Bronze Age settlement is distinct from the later harbour to the south. The linked photographs show the wider coastline."},
      references: [["bmik",""],["gbrief",""]],
      locator: {"catalog":"Mapcarta","number":"32730738","url":"https://mapcarta.com/he/32730738"},
      accessKind: "unknown",
      related: "tel-mikhmoret",
      media: "gbrief",
      approx: true
    },
    {
      section: "hadera",
      id: "tel-gador",
      name: {"ru":"Тель-Гадор · башня на обрыве","en":"Tel Gador · cliff tower","he":"תל גדור"},
      aliases: ["гдор","гедор","гиват ольга","gedor","givat olga"],
      coords: [32.448707,34.879142],
      periods: ["early-islamic"],
      periodText: {"ru":"IX–X вв.","en":"9th–10th centuries"},
      highlight: {"ru":"Возраст башни подсказал уголь в штукатурке","en":"Charcoal in the plaster helped date the tower"},
      desc: {"ru":"На размываемом обрыве у Гиват-Ольги археологи обследовали небольшую постройку с выступающими углами. Возможно, отсюда наблюдали за морем.","en":"Archaeologists surveyed a small structure with projecting corners on the eroding cliff by Givat Olga. It may have been a lookout."},
      detail: {"ru":"Радиоуглеродная датировка угля из штукатурки дала IX–X века. Показана опубликованная координата разведки побережья, точное положение башни на обрыве не подтверждено. В отчёте есть план и фото стен.","en":"Charcoal in the plaster gave a ninth–tenth-century radiocarbon date. The pin uses the published coastal survey reference. The tower’s exact position on the cliff is unconfirmed. See the report for plans and wall photographs."},
      references: [["ngad","1–4"],["gcoast",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:IHM_%D7%A9%D7%9E%D7%95%D7%A8%D7%AA_%D7%98%D7%91%D7%A2_%D7%97%D7%95%D7%A3_%D7%92%D7%93%D7%95%D7%A8.jpeg","author":"VELOCITY_club","license":"Public domain","licenseUrl":"https://creativecommons.org/publicdomain/mark/1.0/","label":{"ru":"Берег заповедника Гдор","en":"Gedor nature reserve coast"}},
      locator: {"catalog":"IAA","number":"S-588/2015","url":"https://hadashot.iaa.org.il/Report_Detail_eng.aspx?id=25459&print=nopic","grid":[188868,706123]},
      accessKind: "excavation",
      approx: true,
      media: "ngad"
    },
    {
      section: "hadera",
      id: "tel-zeror",
      name: {"ru":"Тель-Зерор","en":"Tel Zeror","he":"תל זרור"},
      aliases: ["тель црор","zeror","tzror"],
      coords: [32.42931,34.971371],
      periods: ["bronze-middle","bronze-late","iron-i","iron-ii"],
      periodText: {"ru":"Бронзовый и железный века","en":"Bronze and Iron Ages"},
      highlight: {"ru":"Укреплённое поселение в глубине равнины","en":"A fortified settlement inland"},
      desc: {"ru":"Восточнее Хадеры виден многослойный холм. Его история включает укрепления бронзового века и следы обработки металла.","en":"A mound east of Hadera preserves several settlement layers, including Bronze Age defences and evidence of metalworking."},
      detail: {"ru":"В феврале 1991 года здесь зафиксировали керамику среднего и позднего бронзового века. Ориентир относится ко всему холму.","en":"Work in February 1991 recorded Middle and Late Bronze pottery. The marker locates the mound as a whole."},
      references: [["lzera",""],["nzer",""],["zphoto",""]],
      locator: {"catalog":"Wikipedia","number":"Tel Zeror","url":"https://en.wikipedia.org/wiki/Tel_Zeror"},
      accessKind: "unknown",
      approx: true,
      media: "zphoto"
    },
    {
      section: "hadera",
      id: "heftziba-farm",
      name: {"ru":"Хефциба · ферма","en":"Heftziba farm","he":"חוות חפציבה"},
      aliases: ["хефци ба","hephzibah","hefziba"],
      coords: [32.46372,34.90022],
      periods: ["ottoman"],
      periodText: {"ru":"1906–1929 гг.","en":"1906–1929"},
      highlight: {"ru":"Цитрусовые сады у реки Хадера","en":"Citrus groves by the Hadera River"},
      desc: {"ru":"Ферму на южном берегу реки основали в конце османской эпохи. Здесь выращивали цитрусовые и держали скот.","en":"The farm on the south bank was founded in the late Ottoman period. It grew citrus and raised livestock."},
      detail: {"ru":"Жилые дома работников и конюшня помогают представить устройство фермы. На шкале отмечено время основания. Хозяйство действовало до 1929 года.","en":"Workers’ houses and a stable trace the farm layout. The timeline marks its foundation. The farm operated until 1929."},
      references: [["hefzi",""]],
      photo: {"url":"https://commons.wikimedia.org/wiki/File:%D7%97%D7%95%D7%95%D7%AA_%D7%97%D7%A4%D7%A6%D7%99%D7%91%D7%94.JPG","author":"Dglick5","license":"CC BY-SA 3.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/3.0/"},
      locator: {"catalog":"© OpenStreetMap · ODbL","number":"N3250336103","url":"https://mapcarta.com/N3250336103"},
      accessKind: "unknown"
    }
  ]
};
