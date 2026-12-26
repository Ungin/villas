// Editorial groupings for the Israel atlas, based solely on the published cards.
// Travel suitability is separate from archaeological scope and from UNESCO status.
const ILGuide=(()=>{
  const set=ids=>new Set(ids.trim().split(/\s+/));
  const labels={
    access:{visit:["Для поездки","Places to visit","אתרים לביקור"],check:["Уточнить доступ","Check access","יש לבדוק את הגישה"],
      study:["Доступ не подтверждён","Access unconfirmed","הגישה לא אומתה"],sea:["Под водой","Underwater","מתחת למים"]},
    level:{major:["Главные места","Highlights","אתרים מרכזיים"],local:["Местные открытия","Local discoveries","תגליות מקומיות"],detail:["Детали раскопок","Excavation details","פרטי חפירות"]},
    type:{town:["Города и поселения","Settlements","ערים ויישובים"],monument:["Виллы и памятники","Villas & monuments","וילות ומבנים"],
      mosaic:["Мозаики","Mosaics","פסיפסים"],sacred:["Святыни и некрополи","Sacred & burial sites","פולחן וקבורה"],
      craft:["Ремёсла и винодельни","Crafts & winepresses","מלאכות וגתות"],water:["Вода и дороги","Water & roads","מים ודרכים"],find:["Находки и стоянки","Finds & camps","ממצאים ומחנות"]}
  };
  const check=set("khirbet-qeiyafa tel-bet-shemesh");
  const visitKinds=new Set(["telPark","mound","park","apPark","display","garden","reserve"]);
  const checkKinds=new Set(["trail","interior"]);
  function access(site,p){
    if(p?.accessKind==="sea")return "sea";
    if(site.region==="west_bank"||check.has(site.id)||checkKinds.has(p?.accessKind))return "check";
    if(p)return visitKinds.has(p.accessKind)?"visit":"study";
    // The original base catalogue has visitor notes. Do not infer access for new digs.
    return site.access?.ru && site.access.en?"visit":"study";
  }
  const cache=new WeakMap();
  function entry(site){
    if(site.facets)return site.facets;
    if(!cache.has(site)){
      const p=IL.byId.get(site.id), a=access(site,p);
      const {level,type}=ILRecords.byId.get(site.id);
      cache.set(site,{access:a,level,type});
    }
    return cache.get(site);
  }
  const defaults=()=>({access:"",level:"",type:"",order:"editor"});
  const active=g=>!!(g.access||g.level||g.type);
  const name=(key,value,lang)=>labels[key][value][lang==="ru"?0:lang==="he"?2:1];
  function accessLabel(site,lang){
    if(IL.byId.get(site.id)?.accessKind==="removed")return lang==="ru"?"Только в архиве":lang==="he"?"תיעוד ארכיוני בלבד":"Archive only";
    return name("access",entry(site).access,lang);
  }
  function accepts(site,g,except){
    const e=entry(site);
    return (!g.access || except==="access" || g.access===e.access)
      && (!g.level || except==="level" || g.level===e.level)
      && (!g.type || except==="type" || e.type.includes(g.type));
  }
  const levels={major:0,local:1,detail:2};
  const modes={visit:0,check:1,study:2,sea:3};
  function priority(site,order){
    const e=entry(site);
    if(order==="alpha")return 0;
    if(order==="era")return PERIOD_INDEX[site.mainPeriod];
    if(order==="visit")return modes[e.access]*3+levels[e.level];
    return levels[e.level]*4+modes[e.access];
  }
  const copy={
    ru:{
      access:"Доступ", level:"Значимость · выбор редакции", type:"Тип объекта", any:"Все",
      guideNote:"По описаниям в атласе. Перед поездкой проверьте условия входа.",
    },
    he:{access:"גישה", level:"חשיבות לפי בחירת העורכים", type:"סוג האתר", any:"הכול",
      guideNote:"על סמך התיאורים באטלס. לפני הביקור כדאי לבדוק את תנאי הכניסה."},
    en:{
      access:"Access", level:"Significance · editor’s picks", type:"Site type", any:"All",
      guideNote:"Based on catalogue descriptions. Check admission before visiting.",
    }
  };
  function read(params){
    const guide=defaults();
    for(const [key,values] of Object.entries(labels)){
      const value=params.get(key);
      if(value && Object.hasOwn(values,value))guide[key]=value;
    }
    const era=params.get("era");
    return {guide,era:PERIODS.some(p=>p.id===era)?era:""};
  }
  function controls(lang,changeGuide){
    const text=copy[lang];
    const wrap=document.getElementById("guide-filters");
    wrap.replaceChildren();
    for(const [key,values] of Object.entries(labels)){
      const group=document.createElement("fieldset");
      group.dataset.filter=key;
      const legend=document.createElement("legend");
      legend.textContent=text[key];group.append(legend);
      for(const value of ["",...Object.keys(values)]){
        const b=document.createElement("button");
        b.type="button";b.dataset.value=value;
        b.textContent=value?name(key,value,lang):text.any;
        b.appendChild(document.createElement("small"));
        b.onclick=()=>changeGuide(key,b.getAttribute("aria-pressed")==="true"?"":value);
        group.append(b);
      }
      wrap.append(group);
      if(key==="access"){
        const note=document.createElement("p");note.textContent=text.guideNote;wrap.append(note);
      }
    }
  }
  function counts(guide,visibleSites){
    for(const group of document.querySelectorAll("[data-filter]")){
      const key=group.dataset.filter;
      const rows=visibleSites(key);
      for(const b of group.querySelectorAll("button")){
        const value=b.dataset.value;
        b.setAttribute("aria-pressed",String(value===guide[key]));
        const test={...guide,[key]:value};
        b.querySelector("small").textContent=rows.filter(s=>accepts(s,test)).length;
      }
    }
  }
  return {defaults,entry,accessLabel,accepts,labels,active,name,priority,controls,counts,read};
})();
