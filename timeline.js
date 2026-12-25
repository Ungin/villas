// The epoch texts and the validated reading selection do not require a live map.
"use strict";

const TL_I18N = {
  ru: {
    title: "Археология Израиля по эпохам",
    intro: "От палеолита по 1000 год н. э. включительно. Для каждой эпохи выбраны примеры, а карта показывает все карточки со следами этого времени.",
    note: "У одного памятника могут быть слои нескольких эпох. Длина раздела на шкале не отражает длительность периода.",
    sites: "Выбор редакции",
    choose: "Перейти к эпохе", jump: "Перейти", back: "К началу",
    onMap: "Показать на карте",
    sharon: "Равнина Шарона",
    explore: "Все карточки Шарона",
    unavailable: "Не удалось загрузить полную шкалу. Повторите загрузку или откройте карту.",
    retry: "Повторить", map: "Карта Израиля"
  },
  en: {
    title: "Archaeology of Israel by period",
    intro: "From the Paleolithic through 1000 CE. Explore selected examples below or open the map for every entry with evidence from a period.",
    note: "Places with several occupation layers may appear in multiple periods. The timeline is not to scale.",
    sites: "Editor’s picks",
    choose: "Choose a period", jump: "Go", back: "Back to top",
    onMap: "Show on map",
    sharon: "The Sharon plain",
    explore: "All Sharon entries",
    unavailable: "The full timeline could not be loaded. Try again or open the map.",
    retry: "Retry", map: "Map of Israel"
  }
};

const MAX_SITES = 8;
const esc = s => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tlLang = () => {
  if (window.VRNav) return VRNav.getLang();
  try { return localStorage.getItem("vr_lang")==="en" ? "en" : "ru"; }
  catch { return "ru"; }
};

function timelineReady(index,periods,version) {
  return index && (!version || index.version === Number(version))
    && Array.isArray(periods) && periods.length>0 && periods.at(-1).end===1000
    && Array.isArray(index.eras) && index.eras.length===periods.length
    && index.eras.every((entry,i)=>
      entry?.id===periods[i]?.id && Number.isInteger(entry.total)
      && entry.total>0 && entry.total<=index.size
      && Array.isArray(entry.shown) && entry.shown.length>0
      && entry.shown.length<=Math.min(MAX_SITES,entry.total)
      && entry.shown.every(s=>s?.id && s.name?.ru && s.name.en));
}

function renderTimeline() {
  const lg=tlLang(), L=TL_I18N[lg];
  const el=id=>document.getElementById(id);
  const version=document.documentElement.dataset?.release;
  const map="sites.html?lang="+lg+(version?"&amp;vr="+version:"");
  document.documentElement.lang=lg;
  document.title=L.title+" · Villae Romanae";
  el("tl-title").textContent=L.title;
  const stream=el("tl-stream"), warning=el("tl-warning"), jump=el("tl-jump");
  stream.innerHTML="";
  const data=typeof IL_TIMELINE_INDEX==="undefined"?null:IL_TIMELINE_INDEX;
  if(!timelineReady(data,typeof PERIODS==="undefined"?null:PERIODS,version)){
    warning.hidden=false;
    el("tl-failure").innerHTML=L.unavailable+' <a href="'+map+'">'+L.map+'</a>';
    el("tl-retry").textContent=L.retry;
    el("tl-retry").onclick=()=>location.reload();
    stream.hidden=jump.hidden=el("tl-horizon").hidden=true;
    return;
  }
  warning.hidden=true;
  stream.hidden=jump.hidden=el("tl-horizon").hidden=false;
  el("tl-intro").textContent=L.intro;
  el("tl-note").textContent=L.note;
  el("tl-caption").textContent=L.choose;
  const chooser=el("tl-choose"), selected=chooser.value;
  chooser.innerHTML=PERIODS.map(p=>'<option value="'+p.id+'">'+esc(p.name[lg])+'</option>').join("");
  if(selected)chooser.value=selected;
  const go=el("tl-go");
  go.textContent=L.jump;
  go.onclick=()=>{
    const id="p-"+chooser.value;
    location.hash=id;
    el(id).focus({preventScroll:true});
    el(id).scrollIntoView({block:"start"});
  };

  for(const [i,p] of PERIODS.entries()){
    const {shown,total}=data.eras[i];
    const chips=p.cultures[lg].map(c=>'<span class="tl-chip">'+esc(c)+'</span>').join("");
    const links=shown.map(s=>'<a class="tl-site-link" href="'+map+'#site='+s.id+'">'+esc(s.name[lg])+'</a>').join("");
    const art=document.createElement("article");
    art.className="tl-period";
    art.id="p-"+p.id;
    art.tabIndex=-1;
    art.style.setProperty("--c",p.color);
    art.innerHTML=`
      <div class="tl-card">
        <div class="tl-dates">${esc(p.dateText[lg])}</div>
        <h2 class="tl-name">${esc(p.name[lg])}${p.name.he?'<span class="tl-he" lang="he" dir="rtl">'+esc(p.name.he)+'</span>':""}</h2>
        <div class="tl-cultures">${chips}</div>
        <p class="tl-blurb">${esc(p.blurb[lg])}</p>
        <div class="tl-sites"><span class="tl-sites-label">${L.sites}</span>${links}</div>
        <div class="tl-actions"><a class="tl-map-btn" href="${map}#period=${p.id}">${L.onMap} · ${total} →</a>
          <a class="tl-return" href="#tl-title">${L.back} ↑</a></div>
      </div>`;
    stream.appendChild(art);
  }
  el("tl-horizon").innerHTML='<h2>'+L.sharon+'</h2>'+
    '<a class="tl-map-btn" href="'+map+'&amp;area=sharon#sharon">'+L.explore+' →</a>';
}
renderTimeline();
window.addEventListener("vr:langchange",renderTimeline);
