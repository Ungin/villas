// Offline inventory. Byte lengths and hashes are for whole files, including multi-paper volumes.
// Journal policies are evidence about the journal today, not redistribution grants for old issues.
"use strict";
const BODRUM_PUBLICATIONS = (() => {
  const checked="2026-12-25";
  const baseUrl=url=>url.split("#")[0];
  const rules={
    collan:["CC BY-NC 4.0","https://dergipark.org.tr/en/pub/collan/page/20505"],
    tubaar:["CC BY-NC-ND 4.0","https://dergipark.org.tr/en/pub/tubaar/page/11506"],
    ijegeo:["CC BY-NC 4.0","https://dergipark.org.tr/en/pub/ijegeo/page/6329"],
    bitig:["CC BY-NC-SA 4.0","https://dergipark.org.tr/en/pub/bitigefd/page/14529"],
    amisos:["CC BY-NC 4.0","https://dergipark.org.tr/en/pub/amisos/page/11033"],
    ijsi:["CC BY-NC 4.0","https://dergipark.org.tr/tr/pub/ijsi/writing-rules"]
  };
  const notices={
    mokrisova:["Лицензия статьи · CC BY-NC 4.0","Article licence · CC BY-NC 4.0","https://creativecommons.org/licenses/by-nc/4.0/"],
    tina:["Для копирования нужно согласие TINA · PDF, с. 3","Reproduction requires TINA consent · PDF p. 3"],
    akmed:["© Koç University AKMED","© Koç University AKMED"],
    nilufer:["Права на издание у Nilüfer Belediyesi","Publication rights held by Nilüfer Belediyesi"],
    jmr:["В правилах JMR есть расхождения","JMR licence statements differ","https://dergipark.org.tr/en/pub/jmr/policy"],
    unknown:["Лицензия не подтверждена","Licence unverified"]
  };
  const papers=new Map([
    ["https://dergipark.org.tr/en/download/article-file/1715235",
      "Özer & Şimşek Özer · Asarlık 2017",420441,24,"collan","2596f9c0c54d4e54b31610a84927756ff976f9cc3e13ebde1b6c861426d9156b"],
    ["https://dergipark.org.tr/tr/download/article-file/1726362",
      "Bulut · Pedasa 2018",532992,25,"tubaar","99cd82fb26438592baaa2b1b39788eab91bacc0d1e3cbdf931f3d7236f107af7"],
    ["https://dergipark.org.tr/tr/download/article-file/1726336",
      "Özer · Pedasa 2018",754532,21,"tubaar","127b1a2cacc8a7eab1529ed06014d950b3ae9612890feb5d7c7323dc8a7a6e3d"],
    ["https://www.cambridge.org/core/services/aop-cambridge-core/content/view/60E86FCD9E0ED8D08A6B97B3CD9E800E/S0066154623000042a.pdf/who-were-the-lelegians-interrogating-affiliations-boundaries-and-difference-in-ancient-caria.pdf",
      "Mokrišová · Caria 2023",1944629,29,"mokrisova","d6838db4efc640284b07eecbe96af5fbeb0481b76a6b3d8361d226b4e3acb52c"],
    ["https://www.bodrum.bel.tr/upload/basili_kaynaklar/1_Turgut_Reis_Turk_Denizcilik_Tarihi_Sempozyumu.pdf",
      "Güner · Turgutreis 2013",39747192,296,"unknown","8b9f7d49112c3276317614c8a1c05546afd3ec92b1a7c92751fa586c5be2c179"],
    ["https://ukaas.ktb.gov.tr/Eklenti/7328%2C30arastirma1.pdf",
      "Diler et al. · AST 30/1",156433093,382,"unknown","8c52496d57a6b441aec2b729df39abe41cef67fe3ceb19f3f3bef8f5f5910d3a"],
    ["https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Halicarnassus-Carstens2011.pdf",
      "Carstens · 2011",6645640,12,"unknown","6c6341e54029b12066cc55ed05f42d16c8f528462f66311d2fd999d65165159b"],
    ["https://dergipark.org.tr/tr/download/article-file/290444",
      "Dumankaya · 2015",867873,9,"ijegeo","0966a1b505283cc3bab13a863a36d1ca4450e5e54df8cd97f7450e22b2b1be01"],
    ["https://dergipark.org.tr/tr/download/article-file/152404",
      "Çakmak · Strobilos",978226,10,"unknown","72a93d035350168096d123cdcdc587ef16b838e4084f5bc072ae90e1edad8ba3"],
    ["https://ukaas.ktb.gov.tr/Eklenti/130228%2C20arastirma2pdf.pdf",
      "Diler · AST 20/2",10911086,352,"unknown","124714e3a10258c24423f5bab6eed54bd529e21c7bfccd0d2d41ac99e50435e7"],
    ["https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2004_myndos_yuzey_arastirmasi_23_arastirma_sonuclari_toplantisi_1cilt.pdf",
      "Şahin · AST 23/1",419295,19,"unknown","cb03e9b81eb869079196a587289f5ac1ba39d23601d1e5a2e79591bb781187c8"],
    ["https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Turkey/Myndos-Sahin2014b.pdf",
      "Şahin · TINA 1",788772,14,"tina","edf76cf390d1cb21a3aed70269057b42b6c072b0b2b916f52b33295f65e469f8"],
    ["https://dergipark.org.tr/tr/download/article-file/294122",
      "Şahin & Şener · JMR 8",1457706,26,"jmr","911b6e7cc30ee033c08c8318a65b367a11c8af07f27acfe0943053a7f75502d9"],
    ["https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2009_myndos_kazilari_32_kazi_1.pdf",
      "Şahin et al. · KST 32/1",1064330,27,"unknown","766f4bad21f3ac05f16804e449bd897c89fe6cfff115300a19e73b06fbf9f0af"],
    ["https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2010_yili_myndos_kazisi_33_kazi_sonuclari_toplantisi_1cilt.pdf",
      "Şahin et al. · KST 33/1",853673,32,"unknown","6095d6d74dddb0cd66253c7e82159b385e8aae4dba7ce5720a2710194cb3e6bd"],
    ["https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/KST-AST%20pdf/2005_yili_myndos_kazisi_28_kazi_sonuclari_toplantisi_1cilt.pdf",
      "Şahin · KST 28/1",805474,20,"unknown","5728b5f2f2c43a5aaeff6335f2ce04592ef60e09871b0e5a00d5e0f611539d1f"],
    ["https://dergipark.org.tr/en/download/article-file/1437910",
      "İhtiyar · IJSI 13/2",5596650,36,"ijsi","a4decb88337a2d8673ff2f27712e32cfbba1ded5fbc900a79397324051982412"],
    ["https://uludag.edu.tr/dosyalar/arkeoloji/mustafa/nekropolkitap.pdf",
      "Gündüz & Kırlı Özer · 2019",7077987,253,"nilufer","de775158b2179a631eb3a8ac74b92cf3250ba9d448b88fe19c5f6b99406fb075"],
    ["https://dergipark.org.tr/tr/download/article-file/2151220",
      "Diler et al. · Pedasa 2021",11211977,86,"bitig","54c60a309ba81d499c71d5d543d86d24fa7eb1bd00ebff106bb933999cf3f7ac"],
    ["https://akmedmedia.ku.edu.tr/ANMED/ANMED_15.pdf",
      "Pedasa · ANMED 15",13366224,344,"akmed","ba9ad2f997dd2f2fd02b6fca6b3c94410dd650aa2779a58ea0a29cfa07a5f6f0"],
    ["https://kvmgm.ktb.gov.tr/Eklenti/91086%2Cmugla-bodrum-antik-tiyatrosupdf.pdf?0=",
      "Bodrum Antik Tiyatrosu",13202875,2,"unknown","5710e63d54eed56b75b1caadc0db25840d6990ecbc8b0335388b69d0ac580a73"],
    ["https://www.sdu.dk/-/media/images/om_sdu/institutter/iks/forskning/forskningsprojekter/halikarnassos/annual-reports/report-turkish-danish-archaeological-project-bodrum-2023.pdf",
      "SDU · Halikarnassos 2023",2401747,8,"unknown","79b3bb435529c0b88f7d11d9d2666db25bb6a3348437924fcd45b230cf4bc58e"],
    ["https://dergipark.org.tr/en/download/article-file/4940595",
      "Çur · Amisos 2025",1242483,13,"amisos","5b0587745a690b307e4b0f9366f7d3b56eb6a3b8ee747ad0846cf6d22dcdb625"]
  ].map(([url,title,bytes,pages,rights,sha256])=>[url,{title,bytes,pages,rights,sha256}]));
  function sizeLabel(bytes,ru) {
    const small=bytes<1048576;
    const n=bytes/(small?1024:1048576);
    const unit=small?(ru?"КБ":"KB"):(ru?"МБ":"MB");
    return n.toLocaleString(ru?"ru-RU":"en-US",{maximumFractionDigits:n<100?1:0})+" "+unit;
  }
  const restricted=new Set([
    "https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/abs/excavations-in-caria/43F391D304D08D98D6CED9D3E8DB4C6F",
    "https://www.cambridge.org/core/journals/anatolian-studies/article/abs/strobilos-and-related-sites/60FB758A65E30FECB275C7DBFC5B5BF5",
    "https://www.cambridge.org/core/journals/annual-of-the-british-school-at-athens/article/abs/halicarnassus-peninsula/1FB77F034D962FE5BC356F9168898532"
  ]);
  const journalFiles=new Map([
    ["https://dergipark.org.tr/en/pub/collan/article/919736","https://dergipark.org.tr/en/download/article-file/1715235"],
    ["https://dergipark.org.tr/tr/pub/tubaar/article/925540","https://dergipark.org.tr/tr/download/article-file/1726362"],
    ["https://dergipark.org.tr/tr/pub/tubaar/article/925515","https://dergipark.org.tr/tr/download/article-file/1726336"],
    ["https://dergipark.org.tr/en/pub/ijsi/article/837739","https://dergipark.org.tr/en/download/article-file/1437910"],
    ["https://doi.org/10.1017/S0066154623000042","https://www.cambridge.org/core/services/aop-cambridge-core/content/view/60E86FCD9E0ED8D08A6B97B3CD9E800E/S0066154623000042a.pdf/who-were-the-lelegians-interrogating-affiliations-boundaries-and-difference-in-ancient-caria.pdf"]
  ]);
  const host=url=>url.split("/")[2].replace(/^www\./,"");
  function describe(url,ru) {
    const key=baseUrl(url), file=papers.get(key);
    const t=(r,e)=>ru?r:e;
    if(file) {
      const local=!key.startsWith("https://") || host(key)==="villae-romanae.com";
      const origin=local?t("на сайте","on this site"):t("внешний сайт","external site")+" · "+host(key);
      return {kind:"pdf",local,origin,label:t("Прямой PDF","Direct PDF")+" · "+sizeLabel(file.bytes,ru)+" · "+origin};
    }
    const unknown=t("размер неизвестен","size unknown");
    if(restricted.has(key)) return {kind:"locked",label:t("🔒 Закрыто на Cambridge Core · нужен доступ","🔒 Restricted on Cambridge Core · access required")+" · "+unknown};
    if(journalFiles.has(key)) {
      const size=sizeLabel(papers.get(journalFiles.get(key)).bytes,ru);
      if(key.startsWith("https://doi.org/"))
        return {kind:"open",label:t("Открытая статья на Cambridge Core","Open article on Cambridge Core")+" · CC BY-NC 4.0 · "+size};
      return {kind:"via",label:t("Скачать PDF со страницы DergiPark","Download PDF via DergiPark")+" · "+size};
    }
    if(/^https:\/\/(www\.)?academia\.edu\//.test(key))
      return {kind:"account",label:t("Страница Academia.edu · может потребоваться вход","Academia.edu page · sign-in may be needed")+" · "+unknown};
    if(/^https:\/\/(tezara\.org|thesis\.rawdatalibrary\.net|avesis\.uludag\.edu\.tr|katalog\.bibliothek\.kit\.edu|kazilar\.com|ukaas\.ktb\.gov\.tr)\//.test(key))
      return {kind:"record",label:t("Внешний каталог · полный текст не проверен","External catalogue · full text unverified")+" · "+unknown};
    if(/\.jpe?g$/i.test(key)) return {kind:"image",label:t("Фото на внешнем сайте","External photo")+" · "+unknown};
    return {kind:"web",label:t("Внешняя страница","External page")};
  }
  function rightsInfo(file,ru) {
    const rule=rules[file.rights], note=notices[file.rights];
    return rule ? {label:(ru?"Правила журнала":"Journal policy")+" · "+rule[0],url:rule[1]} :
      {label:note[ru?0:1],url:note[2]};
  }
  function annotate(root,ru,includeWeb=false) {
    for(const a of root.querySelectorAll("a[href]")) {
      if(a.dataset.bdAccess || a.closest(".bd-papers") || a.matches(".nav,.popup-credit") || !a.textContent.trim()) continue;
      const url=a.getAttribute("href");
      if(!url.startsWith("https://") && !papers.has(baseUrl(url))) continue;
      const info=describe(url,ru);
      if(info.kind==="web" && !includeWeb) continue;
      const badge=document.createElement("small");
      badge.className="bd-access bd-access-"+info.kind;
      badge.textContent=info.label;
      a.dataset.bdAccess=info.kind;
      a.append(badge);
    }
  }
  function renderLibrary(root,ru) {
    const list=document.createElement("details"), summary=document.createElement("summary");
    list.className="bd-library";
    summary.textContent=(ru?"Все PDF Бодрума":"All Bodrum PDFs")+" · "+papers.size;
    list.append(summary);
    const note=document.createElement("p");
    note.textContent=ru?"Прямые ссылки на внешние сайты, от меньших файлов к большим. Размер указан за весь документ. Условия журнала могут отличаться от лицензии конкретного выпуска.":
      "Direct external links, smallest files first. Sizes are for complete documents. Journal policies may differ from the terms of an individual issue.";
    list.append(note);
    for(const [url,file] of [...papers].sort((a,b)=>a[1].bytes-b[1].bytes)) {
      const row=document.createElement("div"), a=document.createElement("a");
      a.target="_blank"; a.rel="noopener noreferrer"; a.href=url;
      a.textContent=file.title+" · PDF "+sizeLabel(file.bytes,ru)+" ↗";
      const info=rightsInfo(file,ru), rights=document.createElement(info.url?"a":"small");
      if(info.url) {
        rights.target="_blank"; rights.rel="noopener noreferrer"; rights.href=info.url;
      }
      rights.textContent=info.label;
      const desc=document.createElement("small");
      desc.append(host(url)+" · "+file.pages+(ru?" стр. · ":" pp. · "),rights);
      row.append(a,desc);
      list.append(row);
    }
    root.querySelector("h2").after(list);
  }
  return {checked,baseUrl,papers,sizeLabel,describe,rightsInfo,annotate,renderLibrary,journalFiles};
})();
