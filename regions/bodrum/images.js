// Only licensed landscape photographs. Site photographs and survey plans stay at the publisher.
"use strict";
function bodrumLandscape(file, credit, license, ru, en) {
  return {file, credit, license, caption:{ru, en},
    page:"https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(file.replaceAll(" ","_"))};
}
const BODRUM_IMAGES = {
  bozdag: bodrumLandscape("Turgutreis - Bodrum - panoramio.jpg","Tutku Çetinel","CC BY 3.0","Окрестности · Тургутрейс","Landscape · Turgutreis"),
  "myndos-west": bodrumLandscape("Gümüşlük.jpg","Bright estrellas","CC BY-SA 4.0","Окрестности · Гюмюшлюк","Landscape · Gümüşlük"),
  "myndos-church": bodrumLandscape("Bodrum Gümüşlük.jpg","Bright estrellas","CC BY-SA 4.0","Окрестности · Гюмюшлюк","Landscape · Gümüşlük"),
  "myndos-north": bodrumLandscape("Bodrum - Gümüşlük - panoramio.jpg","HALUK COMERTEL","CC BY 3.0","Окрестности · Гюмюшлюк","Landscape · Gümüşlük"),
  "pedasa-t46": bodrumLandscape("Pedasa, Bodrum, Türkiye, 2026 11.jpg","Koray","CC BY-SA 4.0","Окрестности · Педаса","Landscape · Pedasa"),
  "hal-west": bodrumLandscape("Myndos Gate (Bodrum, Turkey).jpg","Robin & Bazylek","CC BY 2.0","Ориентир у некрополя · Миндские ворота","Landmark beside the cemetery · Myndos Gate"),
  "hal-port": bodrumLandscape("Bodrum Castle and port entrance.jpg","KaTeznik","CC BY-SA 2.0 FR","Вход в гавань и замок, мол под водой","Harbour entrance and castle, the mole lies underwater"),
  "hal-stadium": bodrumLandscape("Panorama Bodrum.jpg","Stimoroll","CC BY-SA 4.0","Окрестности · панорама Бодрума","Landscape · panorama of Bodrum"),
  "pedasa-acropolis": bodrumLandscape("Pedasa, Bodrum, Türkiye, 2026 27.jpg","Koray","CC BY-SA 4.0","Педаса · общий вид местности","Pedasa · site landscape"),
  "pedasa-athena": bodrumLandscape("Pedasa, Bodrum, Türkiye, 2026 63.jpg","Koray","CC BY-SA 4.0","Окрестности · Педаса","Landscape · Pedasa"),
  "pedasa-t1": bodrumLandscape("Pedasa, Bodrum, Türkiye, 2026 54.jpg","Koray","CC BY-SA 4.0","Окрестности · Педаса","Landscape · Pedasa"),
  "hal-mausoleum": bodrumLandscape("The ruins of the Mausoleum at Halicarnassus.jpg","FollowingHadrian","CC BY-SA 4.0","Руины Мавзолея","Ruins of the Mausoleum"),
  "hal-theatre": bodrumLandscape("Bodrum Theatre.jpg","Onur CİHAN","CC BY-SA 4.0","Театр на склоне Гёктепе","The theatre on Göktepe"),
  "hal-myndos": bodrumLandscape("Myndos Gate.jpg","S.L.Kozhin","CC BY-SA 3.0","Миндские ворота","Myndos Gate"),
  "hal-zephyrion": bodrumLandscape("Bodrum Castle (2017).jpg","Serhio Magpie","CC BY 4.0","Замок Святого Петра","St Peter’s Castle"),
  myndos: bodrumLandscape("Myndos Antik Kent Surları.jpg","Tolga Alan","CC BY-SA 4.0","Стены Минда, вид сверху","Myndos walls from above"),
  "myndos-asar": bodrumLandscape("Myndos (Tavşan Adası).jpg","Koray","CC BY-SA 4.0","Остров Асар. Вдали виден Калимнос","Asar Island with Kalymnos in the distance"),
  "myndos-east": bodrumLandscape("Rabbit Island (Gümüslük, Turkey).jpg","Robin & Bazylek","CC BY 2.0","Вход в гавань и остров Асар, вид с холмов","Harbour entrance and Asar Island from the hills"),
  termera: bodrumLandscape("Hills behind Akyarlar - panoramio.jpg","Russ Bailey","CC BY-SA 3.0","Окрестности · Холмы за Акьярларом","Landscape · Hills behind Akyarlar"),
  "geris-burgaztepe": bodrumLandscape("Yalıkavak bay, taken from hilltop to the south, Sept 2011.jpg","DoubleGrazing","CC BY-SA 4.0","Окрестности · Бухта Ялыкавака с южных холмов","Landscape · Yalıkavak bay from the southern hills"),
  alacain: bodrumLandscape("Küdür, Bodrum 01.jpg","CeeGee","CC0","Окрестности · Вид с Кюдюра на бухту и Ялыкавак","Landscape · The bay and Yalıkavak from Küdür"),
  "koyunbaba-quarry": bodrumLandscape("Koyunbaba, 48970 Gümüşlük-Bodrum-Muğla, Turkey - panoramio.jpg","ILIE TROHIN","CC BY 3.0","Окрестности · Коюнбаба, Гюмюшлюк","Landscape · Koyunbaba, Gümüşlük"),
  peynircicegi: bodrumLandscape("Gundogan.jpg","Şadi Bora Karamanoğlu","CC BY-SA 4.0","Окрестности · Гюндоган","Landscape · Gündoğan"),
  madnasa: bodrumLandscape("Göltürkbükü-Bodrum-Muğla, Turkey - panoramio.jpg","BoRa KiLiC","CC BY 3.0","Окрестности · Гёльтюркбюкю","Landscape · Göltürkbükü")
};
