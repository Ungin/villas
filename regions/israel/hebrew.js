// Concise regional reading layer. IDs are stable across language and sort changes.
const ILHebrew=(()=>{
  "use strict";
  const highlights={
    "nahal-mearot": "ארבע מערות במצוק אחד מתעדות כחצי מיליון שנות התפתחות אנושית",
    "shaar-hagolan": "צלמיות מהתקופה הנאוליתית, כ־8,000 שנה לפני זמננו",
    "tel-dan": "כתובת המזכירה את בית דוד",
    "tel-hazor": "עיר כנענית גדולה בהרבה מירושלים בת זמנה",
    "tel-megiddo": "התל שהעניק לארמגדון את שמו",
    "beit-shean": "רחובות ומבנים מהתקופה הרומית והביזנטית שחרבו ברעידת אדמה",
    "tzippori": "דיוקן האישה המכונה ״המונה ליזה של הגליל״ בפסיפס",
    "beit-shearim": "אתר קבורה מרכזי של יהודי העת העתיקה",
    "hamat-tiberias": "הליוֹס וגלגל המזלות בפסיפס בית הכנסת",
    "beit-alfa": "גלגל מזלות מהמאה השישית עם חתימות האמנים",
    "ancient-katzrin": "כפר משוחזר ובו בתים מרוהטים בסגנון המאה השישית",
    "umm-el-kanatir": "בית כנסת שנהרס ברעידת אדמה ושוחזר דיגיטלית אבן אחר אבן",
    "khirbet-minya": "ארמון אומיי לחוף הכנרת ובו פסיפסים, מסגד ומגדלים",
    "gamla": "אבני בליסטרה המעידות על המצור הרומי",
    "kursi": "מנזר ביזנטי גדול על שפת הכנרת",
    "banias": "מערת פאן, מקדש הורדוס והמעיין",
    "achziv": "עיירה פיניקית שייצרו בה ארגמן ומסכות שהגיעו עד סרדיניה",
    "tel-dor": "מעגן טבעי בין עכו למצרים",
    "caesarea-maritima": "עיר הנמל שבנה הורדוס לחוף הים התיכון",
    "apollonia-arsuf": "מווילה לחוף הים ועד כבשנים לייצור זכוכית",
    "old-jaffa": "שער מצרי בגן מעל הים",
    "tel-afek-antipatris": "מעבר קדום ליד הנהר, בצומת דרכים בן אלפי שנים",
    "tel-gezer": "עשר מצבות כנעניות ושער המיוחס לשלמה",
    "beit-guvrin-maresha": "מאות מערות פעמון חצובות בסלע",
    "tel-lachish": "סוללת מצור אשורית מלפני כ־2,700 שנה",
    "tel-bet-shemesh": "עדויות קדומות לעיבוד ברזל",
    "tel-miqne-ekron": "כמאה בתי בד לייצור שמן זית",
    "ashkelon": "שער מקושת מתקופת הברונזה ליד הים",
    "emmaus-nicopolis": "בזיליקה ביזנטית בדרך לאמאוס",
    "tel-arad": "עיר כנענית בת כ־5,000 שנה ומצודה ובה מקדש",
    "mezad-tamar": "שמונה מצודות שנבנו זו על גבי זו בגבול המדבר",
    "mamshit": "עיר נבטית ובה מטמון גדול של מטבעות",
    "haluza": "עיר נבטית בין החולות",
    "shivta": "יישוב ביזנטי ובו תיאור קדום של פני ישו",
    "avdat": "מתחנת שיירות נבטית למעוז ביזנטי בנגב",
    "ein-gedi": "מקדש בן כ־5,500 שנה ובית כנסת שבו נמצא ספר תורה שרוף",
    "masada": "מבצר הורדוס ומערך המצור הרומי סביבו",
    "qumran": "מערות במצוק שבהן נתגלו מגילות מדבר יהודה",
    "city-of-david": "נקבת מים בת כ־2,700 שנה המיוחסת לחזקיהו",
    "jerusalem-archaeological-park": "המדרגות שבהן עלו עולי הרגל למתחם המקדש",
    "ramla-white-mosque-pool": "מאגר מים עבאסי מהמאה השמינית שאפשר לשוט בו",
    "khirbet-qeiyafa": "מצודה בת כ־3,000 שנה מעל עמק האלה",
    "herodium": "הר מלאכותי ובו מבנה המזוהה עם קבר הורדוס",
    "tel-shiloh": "אתר המשכן וארון הברית לפי המסורת המקראית",
    "alexandrium": "מבצר חשמונאי המתנשא לגובה של 728 מטר מעל בקעת הירדן",
    "sebastia-samaria": "תשע שכבות יישוב בגבעה שבה שלטו מלכי ישראל",
    "susya": "כפר יהודי משלהי העת העתיקה ובו רצפות פסיפס",
    "eshtemoa-synagogue": "בית כנסת קדום עם מנורות חקוקות במשקופים",
    "caesarea-theatre": "קיר במה בגובה שלוש קומות",
    "caesarea-promontory-palace": "מים מתוקים על שפת הים",
    "caesarea-coastal-hippodrome": "מסלול מרוצים הפתוח אל הים",
    "caesarea-eastern-hippodrome": "מסלול המרוצים ובו אובליסק",
    "caesarea-mithraeum": "מקום פולחן במחסן לשעבר",
    "caesarea-temple-platform": "ממקדש לכנסייה מתומנת",
    "caesarea-harbour": "שלוש הבריכות של נמל סבסטוס",
    "caesarea-high-aqueduct": "כיצד הגיעו המים לעיר?",
    "caesarea-birds-mosaic": "חצר ובה פסיפס של 120 ציפורים",
    "caesarea-synagogue": "מנורות חקוקות באבן",
    "caesarea-public-baths": "בית מרחץ מעל היציעים",
    "caesarea-governor-baths": "אגף המגורים הפרטי של הנציב",
    "apollonia-roman-villa": "בית על המדרגה הפונה לים",
    "nahal-rishpon": "חדר ליד נחל רשפון",
    "tel-poleg": "תל הצופה על המעבר אל הים",
    "poleg-cut": "מתעלה לאפיק מים",
    "kiryat-nordau": "אגן טבילה בצורת צלב מצופה שיש",
    "netanya-agam-3": "בית מלאכה לייצור קנקנים",
    "netanya-mosaic": "עלי קיסוס על רצפת כנסייה",
    "netanya-iron-anchors": "שלושה עוגני ברזל בעלי זרועות ישרות",
    "netanya-anchors": "חמישה עוגני אבן ודיסקית",
    "umm-khalid-roman-villa": "שרידי צבע אדום, חום, כחול וירוק",
    "tel-ifshar": "גת בשולי התל",
    "tel-mikhmoret": "נמל שקדם לקיסריה",
    "tel-girit": "יישוב קדום ליד מכמורת",
    "tel-gador": "פחם בטיח סייע לתארך את המגדל",
    "tel-zeror": "יישוב מבוצר בפנים הארץ",
    "umm-khalid-zvi-alon": "רצפת סיד וחוטי זכוכית בגוון טורקיז",
    "umm-khalid-quarry": "חציבות מדורגות ושבבי אבן",
    "apollonia-o": "אפולוניה · שטח O",
    "apollonia-r": "אפולוניה · שטח R",
    "apollonia-x": "אפולוניה · שטח X",
    "apollonia-n": "אפולוניה · שטח N/N1",
    "apollonia-k": "אפולוניה · שטח K",
    "apollonia-p": "אפולוניה · שטח P",
    "apollonia-m": "אפולוניה · שטח M",
    "apollonia-t": "אפולוניה · שטח T",
    "apollonia-u": "אפולוניה · שטח U",
    "apollonia-w": "אפולוניה · שטח W",
    "apollonia-east": "גתות, מגדל שדה ומאוזוליאום",
    "hadera-press": "חדרה · ריבועים 7, 8, 11 ו־13",
    "hadera-west": "חדרה · ריבוע 1",
    "hadera-floors": "חדרה · ריבועים 2–3",
    "hadera-slabs": "חדרה · ריבוע 4",
    "hadera-south": "חדרה · ריבועים 5–6",
    "hadera-east": "חדרה · ריבועים 9–10",
    "hadera-threshold": "חדרה · ריבוע 12",
    "tel-hefer-slope": "רצפות אבן וקיר לבני בוץ",
    "caesarea-lower-aqueduct": "מים מסכר נחל תנינים",
    "ramat-poleg-flint": "מה מספרים נתזי הצור שנזרקו?",
    "even-yehuda-flint": "שתי מסורות של ייצור כלים על גבעה אחת",
    "tel-afar": "תעלת ניקוז חוצה רצפה",
    "hadera-winepress": "בעקבות זרימת התירוש",
    "bet-eliezer-wall": "שורה אחת של אבנים מסותתות",
    "bet-eliezer-pool": "צלב בתוך מעגל בקרקעית הבריכה",
    "bet-eliezer-bedding": "מה הסתתר מתחת לבטון?",
    "kfar-saba-tzabar": "קירטון בחדר אחד ואבן בחדר אחר",
    "kh-burin": "73 משקולות במוקד אחד",
    "ibreika-road": "קימור שנועד לנקז מי גשם",
    "ibreika-b2": "שני שימושים במדרון אחד",
    "ibreika-villa": "פסיפסים צבעוניים בשני חדרים",
    "ibreika-wine": "שני משטחי דריכה מרכזיים ושבעה קטנים יותר",
    "ibreika-store": "בסיסי קנקנים שעדיין ניצבו על הרצפה",
    "ibreika-oil": "גלעיני זיתים בתוך קנקן",
    "ibreika-mausoleum": "שברי זכוכית בטיט החיצוני",
    "ibreika-pit": "בור שנמשך מעבר לגבול החפירה",
    "ibreika-south": "כלי חרס בקצה הדרומי",
    "tel-afar-basilica": "מה עמד בראש הגבעה?",
    "ibreika-west-wine": "שני בורות איגום עגולים בגדלים שונים",
    "ibreika-east-wine": "חמש מדרגות יורדות לבור איגום בנפח 11 אלף ליטר",
    "ibreika-dinars": "ארבעה דינרי זהב ודרהם כסף",
    "ibreika-press-bed": "רצפת פסיפס בבית הבד",
    "ibreika-east-b": "כלי חרס מצריים בשולי היישוב",
    "ibreika-east-c": "ידית ברונזה ופקק חרס",
    "ibreika-pebbles": "שתי שכבות של חלוקי נחל",
    "ibreika-flint-c": "כלים בחתך צר",
    "ibreika-flint-d": "עקבות של זרימת מים",
    "eyal-bronze-a": "מבנים ליד מחלף אייל",
    "eyal-bronze-d": "השטח הצפוני ביותר בתוואי הצינור",
    "jaljuliya-acheulian": "מאות אבני יד במישור הצפה קדום",
    "kfar-saba-garden": "כיצד דרכו ענבים וריסקו זיתים?",
    "kfar-saba-millstone": "בת כמה אבן הריחיים?",
    "kfar-saba-mor": "עשרים סנטימטרים בין שתי רצפות",
    "kfar-saba-weight": "שלוש שורות על יושר על גבי זכוכית",
    "kfar-saba-eshkol": "ייתכן שהיה כאן בית מגורים מתחת למדרכה",
    "en-nabi-yamin-coins": "כיצד ארבעה מטבעות מסייעים בתיארוך רצפה?",
    "neve-yamin-tombs": "איזה קבר קדום יותר?",
    "matan-mosaic": "מדוע תיקנו פסיפס לבן?",
    "bnei-dror-winepress": "שימוש חוזר בבור איגום של גת",
    "tel-shevah-winepress": "כבשן כלי חרס שנחפר בתוך גת",
    "mikhmoret-road": "צדפים בין שתי שכבות אבן",
    "maabarot-reservoir": "חרס בטיח מספק רמז",
    "tel-ishqaf": "שש אותיות לטיניות מתחת לרצפה",
    "gan-hefer-winepress": "מדוע הפסיפס מקיף שני פתחים?",
    "yanuv-winepress": "שתי מדרגות יורדות לבור עגול",
    "kfar-yona-olive": "איך מזהים מתקן ריסוק זיתים שנעלם?",
    "kfar-yona-fire": "רצפת אבן שהונחה מעל קיר קדום יותר",
    "or-akiva-reservoir": "מה קרה כשהקיר התמוטט?",
    "jisr-pipe": "למה לבנות קיר בחול?",
    "taninim-dam": "איך הגיעו המים לקיסריה?",
    "akko-tel": "יותר ממאתיים קילוגרם סיגי נפחות",
    "akko-piers": "זכוכית כחולה מעוטרת בחוטים בשלושה צבעים",
    "akko-stamps": "טביעה עגולה אחת וארבע טביעות מלבניות",
    "akko-quay": "צוללים תיעדו 7.4 מטרים משפת הרציף",
    "akko-heracles": "רעמת אריה ופיו על שבר חרס",
    "akko-zemer": "מטבע אחד ושתי שאלות תיארוך שונות",
    "akko-floor": "אגן מטויח מתחת לפסיפס",
    "tel-beer-sheva": "אבני מזבח בשימוש חוזר במחסן",
    "bs-beter": "כבשנים, כורי היתוך ועפרות מפינאן",
    "bs-market": "קריאת שכבות היישוב ליד השוק",
    "bs-eshel": "חמישה מטבעות ושני שלבי בנייה",
    "bs-station": "חדרים שקועים וממגורות בחצר",
    "bs-hankin": "שני מבנים והכניסה למרתף 44",
    "bs-balfour": "שלוש קבוצות קברים מתחת לריצוף"
  };
  const dates={
    "masada-northern-palace": "סביב 30–25 לפנה״ס, ימי הורדוס",
    "herodium-upper-palace": "23–15 לפנה״ס, ימי הורדוס",
    "dok-fortress": "המאה השנייה לפנה״ס, התקופות הסלאוקית והחשמונאית",
    "alexandrium-sartaba": "המאה הראשונה לפנה״ס, ימי אלכסנדר ינאי ושיקום בימי הורדוס",
    "apollonia-roman-villa": "המאה הראשונה עד ראשית המאה השנייה לספירה",
    "cypros-fortress": "מבצר חשמונאי שחודש בידי הורדוס בסביבות 30 לפנה״ס",
    "hyrcania-fortress": "המאות השנייה והראשונה לפנה״ס, הרחבה בימי הורדוס",
    "ein-feshkha": "המאה הראשונה לפנה״ס עד המאה הראשונה לספירה",
    "horvat-aqav": "המאה הראשונה לפנה״ס עד המאה הראשונה לספירה, וילה ביזנטית מהמאות החמישית עד השביעית",
    "caesarea-promontory-palace": "סוף המאה הראשונה לפנה״ס והתקופה הרומית",
    "jerusalem-herods-palace-citadel": "מסביבות 23 לפנה״ס עד שנת 70 לספירה",
    "sepphoris-dionysus-house": "סביב שנת 200 לספירה, התקופה הרומית",
    "horvat-eleq": "המאה הראשונה לפנה״ס עד המאה הראשונה לספירה",
    "ein-yael": "המאות השנייה והשלישית לספירה",
    "khirbet-el-muraq": "המאה הראשונה לפנה״ס עד המאה השנייה לספירה",
    "tel-anafa": "סוף המאה השנייה עד המאה הראשונה לפנה״ס ושימוש חוזר בתקופה הרומית הקדומה",
    "caesarea-birds-mosaic": "התקופה הביזנטית",
    "jericho-winter-palaces": "סוף המאה השנייה לפנה״ס עד המאה הראשונה לספירה, החשמונאים ובית הורדוס",
    "banias-agrippa-palace": "המחצית השנייה של המאה הראשונה לספירה, אגריפס השני",
    "lod-mosaic-villa": "סביב שנת 300 לספירה, התקופה הרומית המאוחרת",
    "jerusalem-palatial-mansion": "המאה הראשונה לפנה״ס עד שנת 70 לספירה",
    "caesarea-maritima": "מהתקופה ההלניסטית עד התקופה המוסלמית הקדומה",
    "beit-shean-scythopolis": "עיר בדקפוליס, שיא פריחתה במאות הראשונה עד השישית לספירה",
    "sepphoris-tzippori": "המאה הראשונה לפנה״ס עד התקופה הביזנטית, בירת הגליל",
    "tiberias-hamat": "נוסדה בידי הורדוס אנטיפס בסביבות שנת 20 לספירה",
    "hippos-sussita": "עיר בדקפוליס, מהמאה השנייה לפנה״ס עד שנת 749 לספירה",
    "gamla": "המאה הראשונה לפנה״ס עד לחורבן בשנת 67 לספירה",
    "beit-guvrin-maresha": "אלוותרופוליס, מעמד של עיר מסביבות שנת 200 לספירה",
    "ashkelon": "עיר חופשית בתקופה הרומית",
    "akko-ptolemais": "מושבה רומית מימי קלאודיוס",
    "tel-dor": "עיר נמל משנת 63 לפנה״ס עד המאה השלישית לספירה",
    "antipatris-tel-afek": "נוסדה בידי הורדוס במאה הראשונה לפנה״ס",
    "emmaus-nicopolis": "עיר רומית, פוליס בשם ניקופוליס משנת 221 לספירה",
    "jerusalem-aelia-capitolina": "איליה קפיטולינה, נוסדה בידי אדריאנוס בסביבות שנת 130 לספירה",
    "sebastia-samaria": "נבנתה מחדש בידי הורדוס בשם סבסטי בשנת 27 לפנה״ס",
    "banias-caesarea-philippi": "קיסריה של פיליפוס, בירת הטטררכיה של פיליפוס מסביבות שנת 2 לפנה״ס",
    "magdala": "עיירת דייגים מהמאה הראשונה לפנה״ס עד המאה הראשונה לספירה",
    "avdat": "מהמאה השלישית לפנה״ס עד המאה השביעית לספירה, מהתקופה הנבטית עד הביזנטית",
    "mamshit": "עיר נבטית ובה חיל מצב רומי משנת 106 לספירה",
    "shivta": "מהמאה הראשונה לפנה״ס עד התקופה המוסלמית הקדומה",
    "umm-khalid-roman-villa": "המאות הראשונה עד השלישית לספירה ושכבות מאוחרות מהמאות השישית עד השמינית",
    "ibreika-villa": "התקופה הרומית המאוחרת"
  };
  const summary=site=>highlights[site.id];
  const date=site=>dates[site.id];
  const full=`<div class="he-full">לקריאת התיאור המלא
    <button type="button" lang="ru" dir="ltr" data-full="ru">Русский</button>
    <button type="button" lang="en" dir="ltr" data-full="en">English</button></div>`;
  // Build a separate short record. Full editorial fields remain untouched.
  function entry(site,arch){
    const chronology=arch?site.periods.map(id=>PERIOD_BY_ID[id].name.he).join(" · "):date(site);
    return {id:site.id,name:site.name,coords:site.coords,links:site.links,type:site.type,
      subtype:site.subtype,periods:site.periods,mainPeriod:site.mainPeriod,view:site.view,
      desc:{he:arch?summary(site):chronology},periodText:{he:chronology}};
  }
  function card(site,arch,t,research,item,refs) {
    const esc=StrataCard.escape, p=IL.byId.get(site.id);
    const access=arch?ILGuide.accessLabel(site,"he"):"";
    const topics=arch?ILGuide.entry(site).type.map(k=>ILGuide.name("type",k,"he")).join(" · "):t.subtypes[site.subtype];
    const title=key=>"il-"+site.id+"-"+key;
    const panel=(key,label)=>`<button type="button" data-il-panel="${key}" aria-controls="${title(key)}" aria-pressed="${research===(key==="research")}">${label}</button>`;
    const wh=IL.heritage(site);
    const source=(url,label)=>`<a class="il-link" target="_blank" rel="noopener noreferrer" href="${esc(url)}"><bdi>${esc(label)}</bdi> ↗</a>`;
    const other=IL.counterpart(site.id,arch);
    const cross=other?`<a class="il-jump" href="${arch?"villas.html":"sites.html"}?lang=he#${arch?"":"site="}${esc(other)}">${arch?"למפת הווילות":"למפת האתרים"}</a>`:"";
    const links=item.links.map(l=>source(l.url,l.label)).join("");
    const loc=p?.locator?.number;
    const city=IL.collectionKey(p?.section);
    const warning=site.region==="west_bank"?`<div class="popup-warn"><strong>${esc(t.wbWarnTitle)}</strong><span>${esc(t.wbWarnText)}</span></div>`:"";
    return `<div class="popup-body" lang="he" dir="rtl">
      ${StrataCard.heading(item)}
      <div class="il-tabs" role="group" aria-label="כרטיס">
        ${panel("overview","סקירה")}${panel("research","מקורות")}
        <button type="button" data-expand-card aria-pressed="false" aria-label="מצב קריאה">⛶</button>
        <button type="button" data-share aria-label="שיתוף">${ILExplore.icon("share")}</button>
      </div>
      <div class="il-feedback" role="status"></div>
      <div class="il-scroll" id="${title("overview")}" data-il-content="overview" role="region" tabindex="0" aria-label="סקירה" ${research?"hidden":""}>
        ${warning}<div class="il-summary">${StrataCard.period(item)}</div>
        ${arch?StrataCard.description(item):""}
        <p>${esc(topics)}</p>
        ${access?`<div class="il-access">${esc(access)} · לפני ביקור יש לבדוק את תנאי הכניסה.</div>`:""}
        ${wh?`<div class="il-heritage" data-registry="${wh.list}">${esc(ILCards.heritageLabel(site,"he"))}</div>`:""}
        ${city?`<a class="il-link" href="${city}.html?lang=he#${site.id}">לאוסף ${esc(IL.zones[city].he)}</a>`:""}
        ${cross}${full}
      </div>
      <div class="il-scroll" id="${title("research")}" data-il-content="research" role="region" tabindex="0" aria-label="מקורות" ${research?"":"hidden"}>
        ${loc?`<p>זיהוי החפירה · <bdi dir="ltr">${esc(loc)}</bdi></p>`:""}
        <p>${p?.approx?"מיקום משוער":"נקודת המפה"} · <bdi dir="ltr">${esc(site.coords.join(", "))}</bdi></p>
        ${refs}${links}${full}
      </div>
      <div class="il-story" hidden></div>
    </div>`;
  }
  return {entry,card,summary,date,full};
})();
