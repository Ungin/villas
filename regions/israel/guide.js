// Editorial groupings for the Israel atlas, based solely on the published cards.
// Travel suitability is separate from archaeological scope and from UNESCO status.
const ILGuide=(()=>{
  const set=ids=>new Set(ids.trim().split(/\s+/));
  const major=set(`nahal-mearot tel-hazor tel-megiddo beit-shean tzippori beit-shearim
    caesarea-maritima apollonia-arsuf old-jaffa beit-guvrin-maresha tel-beer-sheva avdat
    masada city-of-david jerusalem-archaeological-park herodium tel-dan banias`);
  const local=set(`tel-poleg poleg-cut tel-mikhmoret tel-girit tel-gador tel-zeror netanya-mosaic
    netanya-anchors netanya-iron-anchors umm-khalid-roman-villa kiryat-nordau ramat-poleg-flint
    ibreika-villa ibreika-dinars jaljuliya-acheulian hadera-press tel-afar tel-afar-basilica
    kfar-saba-weight kfar-saba-millstone en-nabi-yamin-coins bnei-dror-winepress tel-shevah-winepress
    tel-ishqaf gan-hefer-winepress mikhmoret-road kfar-yona-olive maabarot-reservoir
    apollonia-roman-villa bet-eliezer-pool caesarea-high-aqueduct caesarea-birds-mosaic`);
  const topics={
    town:set(`kfar-yona-fire kfar-saba-garden kfar-saba-eshkol kfar-saba-mor kfar-saba-millstone en-nabi-yamin-coins matan-mosaic
      shaar-hagolan tel-dan tel-hazor tel-megiddo beit-shean tzippori ancient-katzrin gamla
      achziv tel-dor caesarea-maritima apollonia-arsuf old-jaffa tel-afek-antipatris tel-gezer
      beit-guvrin-maresha tel-lachish tel-bet-shemesh tel-miqne-ekron ashkelon emmaus-nicopolis
      tel-arad tel-beer-sheva mamshit haluza shivta avdat ein-gedi qumran city-of-david
      jerusalem-archaeological-park tel-shiloh sebastia-samaria susya tel-poleg tel-mikhmoret
      tel-girit tel-zeror apollonia-t apollonia-east hadera-floors hadera-slabs hadera-south hadera-east
      hadera-threshold tel-hefer-slope bet-eliezer-wall bet-eliezer-bedding kfar-saba-tzabar
      ibreika-south ibreika-pebbles eyal-bronze-a eyal-bronze-d netanya-agam-3`),
    monument:set(`khirbet-minya gamla masada mezad-tamar khirbet-qeiyafa herodium alexandrium
      caesarea-theatre caesarea-promontory-palace caesarea-coastal-hippodrome caesarea-eastern-hippodrome
      caesarea-birds-mosaic apollonia-roman-villa umm-khalid-roman-villa tel-gador ibreika-villa tel-arad`),
    mosaic:set(`gan-hefer-winepress tel-ishqaf yanuv-winepress matan-mosaic tel-shevah-winepress netanya-mosaic kiryat-nordau caesarea-birds-mosaic apollonia-u tel-afar ibreika-villa
      beit-alfa tzippori hamat-tiberias khirbet-minya susya`),
    sacred:set(`neve-yamin-tombs beit-shearim hamat-tiberias beit-alfa umm-el-kanatir kursi banias emmaus-nicopolis
      ein-gedi jerusalem-archaeological-park ramla-white-mosque-pool tel-shiloh susya eshtemoa-synagogue
      caesarea-mithraeum caesarea-temple-platform caesarea-synagogue kiryat-nordau apollonia-k
      apollonia-p ibreika-b2 ibreika-mausoleum tel-afar-basilica`),
    craft:set(`taninim-dam gan-hefer-winepress yanuv-winepress kfar-yona-olive tel-ishqaf
      kfar-saba-garden kfar-saba-millstone bnei-dror-winepress tel-shevah-winepress
      tel-miqne-ekron tel-bet-shemesh netanya-agam-3 tel-ifshar umm-khalid-quarry apollonia-o
      apollonia-n apollonia-w hadera-press hadera-winepress bet-eliezer-pool kh-burin ibreika-b2
      ibreika-wine ibreika-store ibreika-oil ibreika-west-wine ibreika-east-wine ibreika-press-bed
      ibreika-east-c ramat-poleg-flint`),
    water:set(`taninim-dam jisr-pipe or-akiva-reservoir maabarot-reservoir mikhmoret-road
      matan-mosaic tel-dor city-of-david ramla-white-mosque-pool caesarea-harbour caesarea-high-aqueduct
      caesarea-public-baths caesarea-governor-baths poleg-cut netanya-iron-anchors netanya-anchors
      tel-mikhmoret apollonia-x hadera-west caesarea-lower-aqueduct bet-eliezer-pool ibreika-road
      ibreika-dinars ibreika-flint-d`),
    find:set(`tel-ishqaf kfar-saba-weight en-nabi-yamin-coins nahal-mearot shaar-hagolan qumran nahal-rishpon netanya-iron-anchors netanya-anchors
      umm-khalid-zvi-alon apollonia-r apollonia-m ramat-poleg-flint even-yehuda-flint kh-burin
      ibreika-pit ibreika-dinars ibreika-east-b ibreika-flint-c ibreika-flint-d jaljuliya-acheulian`)
  };
  const labels={
    access:{visit:["Для поездки","Places to visit"],check:["Уточнить доступ","Check access"],
      study:["Доступ не подтверждён","Access unconfirmed"],sea:["Под водой","Underwater"]},
    level:{major:["Главные места","Highlights"],local:["Местные открытия","Local discoveries"],detail:["Детали раскопок","Excavation details"]},
    type:{town:["Города и поселения","Settlements"],monument:["Виллы и памятники","Villas & monuments"],
      mosaic:["Мозаики","Mosaics"],sacred:["Святыни и некрополи","Sacred & burial sites"],
      craft:["Ремёсла и винодельни","Crafts & winepresses"],water:["Вода и дороги","Water & roads"],find:["Находки и стоянки","Finds & camps"]}
  };
  const check=set("khirbet-qeiyafa tel-bet-shemesh");
  const visitKinds=new Set(["park","apPark","display","garden","reserve"]);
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
    if(!cache.has(site)){
      const p=IL.byId.get(site.id), a=access(site,p);
      const level=major.has(site.id)?"major":(!p || local.has(site.id) || a==="visit")?"local":"detail";
      const type=Object.keys(topics).filter(k=>topics[k].has(site.id));
      cache.set(site,{access:a,level,type});
    }
    return cache.get(site);
  }
  const defaults=()=>({access:"",level:"",type:"",order:"editor"});
  const active=g=>!!(g.access||g.level||g.type);
  const name=(key,value,lang)=>labels[key][value][lang==="ru"?0:1];
  function accessLabel(site,lang){
    if(IL.byId.get(site.id)?.accessKind==="removed")return lang==="ru"?"Только в архиве":"Archive only";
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
