// Optional DOM integration test with real Leaflet. No network or browser profile.
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const {JSDOM,VirtualConsole}=require('jsdom');
const root=process.argv[2]||path.resolve(__dirname,'../..');
const file=p=>fs.readFileSync(path.join(root,p),'utf8');
const leaflet=fs.readFileSync(require.resolve('leaflet/dist/leaflet.js'),'utf8');
const release=JSON.parse(file('release.json')).version;
async function load(page,params,width,{probe=false,omit=[],storage=true,navigationOnly=false,read=file}={}){
 const source=read(page),errors=[],vc=new VirtualConsole();
 vc.on('jsdomError',e=>{console.error(page,e.message,e.detail?.stack?.slice(0,490));errors.push(e.message)});
 const dom=new JSDOM(source,{url:'https://villae-romanae.com/'+page+params,runScripts:"outside-only",pretendToBeVisual:true,virtualConsole:vc});
 const w=dom.window,d=w.document;
 if(!storage)Object.defineProperty(w,"localStorage",{get(){throw new w.DOMException("Blocked","SecurityError")}});
 w.SVGSVGElement.prototype.createSVGRect=()=>({});
 // jsdom lacks modal presentation. Exercise the real dialog handlers and form state.
 w.HTMLDialogElement.prototype.showModal??=function(){this.open=true};
 w.HTMLDialogElement.prototype.close??=function(){this.open=false};
 Object.defineProperty(w,"innerWidth",{value:width});
 Object.defineProperty(w,"innerHeight",{value:850});
 w.Element.prototype.scrollIntoView=()=>{};
 Object.defineProperty(w.HTMLElement.prototype,"clientWidth",{get:()=>width});
 Object.defineProperty(w.HTMLElement.prototype,"clientHeight",{get:()=>740});
 w.matchMedia=q=>({matches:width<=parseInt(q.match(/(\d+)px/)[1]),addEventListener:()=>{}});
 w.fetch=async()=>({ok:true,json:async()=>JSON.parse(read("release.json"))});
 let vm=require("node:vm"),ctx=dom.getInternalVMContext();
 const run=(s,filename='test')=>vm.runInContext(s,ctx,{filename});
 for(let tag of d.querySelectorAll('script[src]')){
  let url=new URL(tag.src),p=url.pathname.slice(1);
  if(navigationOnly && !["regions/directory.js","engine/localization.js","nav.js","regions/israel/navigation.js"].includes(p))continue;
  if(omit.includes(url.hostname==="unpkg.com"?"leaflet":p))continue;
  try{run(url.hostname==="unpkg.com"?leaflet:read(p),p)}
  catch(e){if(!probe)throw e;errors.push(e.message)}
 }
 await new Promise(r=>setTimeout(r,45));
 const one=q=>d.querySelector(q),all=q=>[...d.querySelectorAll(q)];
 if(probe)return {w,d,one,all,run,errors};
 const ru=params.includes('lang=ru');
 assert(one('#about-title').textContent.endsWith(' · v'+release));
 assert(one('#nm-about').textContent.includes('v'+release));
 if(width<=660)assert.equal(one('.nav-tabs a').textContent,ru?'Атлас':'Atlas');
 assert(!one('#il-region')); assert(!one('.sb-controls select'));
 // A visitor pans away from the initial area and narrows the results there.
 // Even a transient fit followed by a corrective pan would be distracting.
 async function checkFilterView(){
   const map=run('map'), arch=page==="sites.html";
   map.closePopup();
   map.setView([32.31462,34.84931],15,{animate:false});
   const view=()=>[map.getCenter().lat,map.getCenter().lng,map.getZoom()];
   const initial=view();
   let moves=0;
   const track=()=>moves++;
   map.on("movestart zoomstart",track);
   const unchanged=label=>{
     assert.deepEqual(view(),initial,page+" "+label);
     assert.equal(moves,0,page+" moved during "+label);
   };
   const click=selector=>{one(selector).click();unchanged(selector)};
   click("#filter-toggle");
   if(arch){
     click('[data-filter=access] [data-value=visit]');
     click('[data-filter=type] [data-value=mosaic]');
     click('[data-filter=level] [data-value=local]');
     assert.equal(all(".site-card").length,9);
     click("#pf-none");assert.equal(all(".site-card").length,0);
     click('.pf-row[data-id="byzantine"]');
     click("#pf-all");click("#f-unesco");
     click("#reset-atlas");
     click("#sidebar-close");click("#trip-toggle");click("#trip-toggle");
     click("#filter-toggle");
     const q=one("#search");
     q.value="Kfar Saba";q.dispatchEvent(new w.Event("input"));
     click('[data-filter=type] [data-value=craft]');
     assert.equal(all(".site-card").length,2);
     await new Promise(r=>setTimeout(r,380));unchanged("filter during search");
     q.value="";q.dispatchEvent(new w.Event("input"));
     await new Promise(r=>setTimeout(r,380));unchanged("clear search");
   }else{
     click("#f-villa");click(".star-btn");click("#f-wb");
     assert(all(".site-card").length<42);
   }
   click("#reset-atlas");click("#sidebar-close");
   assert.equal(all(".site-card").length,arch?162:42);
   await new Promise(r=>setTimeout(r,50));unchanged("reset and close");
   map.off("movestart zoomstart",track);
   one(".il-home").click();
   assert(map.getZoom()<initial[2],"Home must still reframe Israel");
   console.log("Stable center and zoom through filters, reset and close OK",page,width);
 }
 if(page==="sites.html" && params.includes("&type=mosaic")){
   assert.equal(all(".site-card").length,9);
   assert.equal(one("#trip-toggle").getAttribute("aria-pressed"),"true");
   assert.equal(new URL(w.location.href).searchParams.get("type"),"mosaic");
   one("#filter-toggle").click();
   assert(one("#sidebar").classList.contains("open")&&!one("#options").hidden);
   assert.equal(one('[data-filter=type] [data-value=mosaic]').getAttribute("aria-pressed"),"true");
   one("#reset-atlas").click();assert.equal(all(".site-card").length,162);
   console.log("Atlas selection on the map, reset OK");
 }else if(page==="sites.html" && params.endsWith("#visit")){
   assert.equal(all(".site-card").length,54);assert.equal(one("[data-visit]").getAttribute("aria-pressed"),"true");
   one("#reset-atlas").click();assert.equal(w.location.hash,"");assert.equal(all(".site-card").length,162);
   console.log("Trip preset + reset OK");
 }else if(page==="beersheba.html"){
   assert.equal(all(".ak-record").length,7);
   assert.equal(all(".ak-paper").length,13);
   assert.equal(all(".ak-doi a").length,12);
   assert.equal(all("#ak-plan svg a").length,7);
   assert.equal(all('.ak-figures a[href*="/Images/"]').length,21);
   assert(one(".ak-hero a.ak-primary").href.endsWith("#beersheba"));
   for(const a of all('.ak-cite, #ak-plan svg a'))assert(d.getElementById(a.getAttribute("href").slice(1)));
   const papers=decodeURIComponent(one("#ak-ris").href.split(",").slice(1).join(","));
   assert.equal((papers.match(/^TY  - /gm)||[]).length,13);
   assert.equal((papers.match(/^ER  -/gm)||[]).length,13);
   assert.match(papers,/AU  - Filin, Anna/);
   assert.match(papers,/ED  - Herzog, Ze/);
   const jump=async hash=>{w.location.hash=hash;await new Promise(r=>setTimeout(r,40))};
   if(params.endsWith("#ref-bsOger"))assert(!one("#bibliography").hidden);
   else assert(!one("#places").hidden);
   await jump("#bs-hankin");
   assert(one("#bs-hankin").open && one("#bibliography").hidden);
   await jump(one('#bs-hankin a[href="#ref-bsOger"]').hash);
   assert(!one("#bibliography").hidden && one("#ref-bsOger .ak-byline").textContent.includes("Anna Filin"));
   w.VRNav.setLang(ru?"en":"ru");
   assert.equal(one(".ak-hero h1").textContent,ru?"Beersheba":"Беэр-Шева");
   assert.equal(w.location.hash,"#ref-bsOger");
   await jump(one("#ref-bsOger .ak-cite").hash);
   assert(one("#bs-hankin").open && !one("#places").hidden);
   w.dispatchEvent(new w.Event("beforeprint"));assert.equal(all(".ak-record[open]").length,7);
   w.dispatchEvent(new w.Event("afterprint"));assert.equal(all(".ak-record[open]").length,1);
   console.log("Beersheba collection, bibliography, print and RIS OK",width,params);
 }else if(page==="sites.html"&&params.endsWith("#site=bs-hankin")){
   assert.equal(all(".site-card").length,7);
   assert(one(".il-focus[href$='#bs-hankin']"));
   assert(one(".il-focus[href$='#ref-bsHankin']"));
   assert(!one(".il-map"));
   one(".leaflet-popup-close-button").click();
   assert.equal(w.location.hash,"#beersheba");
   console.log("Beersheba individual record and return OK",width);
 }else if(page==="sites.html"&&params.endsWith("#beersheba")){
   assert.equal(all(".site-card").length,7);
   assert(one('#map-feature a[href*="beersheba.html"]'));
   w.VRNav.setLang(ru?"en":"ru");
   assert.equal(all(".site-card").length,7);
   const center=run("map.getCenter().toString()"), zoom=run("map.getZoom()");
   one("#filter-toggle").click();
   one("[data-filter=access] [data-value=visit]").click();
   assert.equal(all(".site-card").length,1);
   assert.equal(one(".site-card").dataset.id,"tel-beer-sheva");
   assert.equal(run("map.getCenter().toString()"),center);assert.equal(run("map.getZoom()"),zoom);
   one(".site-card").click();
   assert(one('.il-focus[href$="#tel-beer-sheva"]'));
   assert(one('.popup-body a[href*="tel-beer-sheva-national-park"]'));
   one(".leaflet-popup-close-button").click();
   one("#reset-atlas").click();
   assert.equal(all(".site-card").length,7);
   one("#all-israel").click();assert.equal(all(".site-card").length,162);
   assert.equal(w.location.hash,"");
   console.log("Beersheba map, stable filters, language, park link and reset OK",width);
 }else if(page==="akko.html"){
   assert.equal(all(".ak-record").length,7);
   assert.equal(all(".ak-paper").length,14);
   assert.equal(all(".ak-figures a").length,19);
   assert.equal(all("#ak-plan svg a").length,7);
   assert.equal(all(".ak-doi a").length,13);
   assert(one(".ak-hero a.ak-primary").href.endsWith("#akko"));
   const papers=decodeURIComponent(one("#ak-ris").href.split(",").slice(1).join(","));
   assert.equal((papers.match(/^TY  - /gm)||[]).length,14);
   assert.equal((papers.match(/^ER  -/gm)||[]).length,14);
   assert.match(papers,/AU  - Sharvit, Jacob/);
   const jump=async hash=>{w.location.hash=hash;await new Promise(r=>setTimeout(r,40))};
   if(params.endsWith("#ref-akQuay"))assert(!one("#bibliography").hidden && one("#places").hidden);
   for(const a of all('.ak-cite, #ak-plan svg a')){
     assert(d.getElementById(a.getAttribute('href').slice(1)),a.getAttribute('href'));
   }
   await jump("#akko-quay");
   assert(one("#akko-quay").open && !one("#places").hidden);
   assert(one("#akko-quay .ak-locator a").href.endsWith("#site=akko-quay"));
   await jump(one("#akko-quay .ak-cite").hash);
   assert.equal(w.location.hash,"#ref-akQuay");
   assert(!one("#bibliography").hidden);
   one("#ref-akQuay button").click();
   assert(one("#ref-akQuay textarea").value.includes("10.69704/"));
   let copied;
   Object.defineProperty(w.navigator,"clipboard",{value:{writeText:async v=>{copied=v}}});
   one("#ref-akPits button").click();
   assert(copied.includes("Artzy")&&copied.includes("26308"));
   w.VRNav.setLang(ru?"en":"ru");
   assert(!one("#bibliography").hidden && one("#akko-quay").open);
   assert.equal(one(".ak-hero h1").textContent,ru?"Akko":"Акко");
   assert.equal(w.location.hash,"#ref-akQuay");
   await jump(one("#ref-akQuay .ak-cite").hash);
   assert(one("#akko-quay").open && !one("#places").hidden);
   w.dispatchEvent(new w.Event("beforeprint"));
   assert.equal(all(".ak-record[open]").length,7);
   w.dispatchEvent(new w.Event("afterprint"));
   assert.equal(all(".ak-record[open]").length,1);
   console.log("Akko collection, reference round trip, copy, RIS and print OK",width);
 }else if(page==="sites.html"&&params.endsWith("#site=akko-quay")){
   assert.equal(all(".site-card").length,7);
   assert(one(".il-focus[href$='#akko-quay']"));
   one(".leaflet-popup-close-button").click();
   assert.equal(w.location.hash,"#akko");
   assert.equal(all(".site-card").length,7);
   console.log("Akko individual record and map return OK",width);
 }else if(page==="sites.html"&&params.endsWith("#akko")){
   assert.equal(all(".site-card").length,7);
   assert.equal(run('state.areaHash'),"#akko");
   assert(one('#map-feature a[href*="akko.html"]'));
   const center=run("map.getCenter().toString()"), zoom=run("map.getZoom()");
   one("#filter-toggle").click();
   one("[data-filter=access] [data-value=sea]").click();
   assert.equal(all(".site-card").length,1);
   assert.equal(one(".site-card").dataset.id,"akko-quay");
   assert.equal(run("map.getCenter().toString()"),center);assert.equal(run("map.getZoom()"),zoom);
   one(".site-card").click();
   assert(one('.il-focus[href*="akko.html"][href$="#akko-quay"]'));
   assert(one('.il-focus[href*="#ref-akQuay"]'));
   assert(!one(".il-map"));
   one(".leaflet-popup-close-button").click();
   one("#reset-atlas").click();
   assert.equal(all(".site-card").length,7);
   one("#all-israel").click();assert.equal(all(".site-card").length,162);
   assert.equal(w.location.hash,"");
   console.log("Akko map, filters, cross-links and reset OK",width);
 }else if(page==="sites.html"){
  assert.equal(all('.site-card').length,162);
  assert.equal(all('.pf-row').length,14);
  assert.equal(one('.pf-row[data-id="byzantine"] .pf-count').textContent,'108');
  if(['#sharon','#hefer','#waterworks','#kfar-saba','#ibreika','#netanya'].includes(w.location.hash)){
   assert.equal(run('state.areaHash'),w.location.hash);
   assert(run('map.getZoom()')>=10);
   assert(one('[data-id="masada"]'));
  }
  if(!w.location.hash){
   const count=()=>all(".site-card").length;
   assert.equal(one(".basemap-btn.active").textContent,ru?"Рельеф":"Terrain");
   for (const i of [2,1,0]){
     all(".basemap-btn")[i].click();
     assert.equal(all(".basemap-btn")[i].getAttribute("aria-pressed"),"true");
     assert.equal(one("#map").classList.contains("map-base-light"),i===2);
     assert.equal(one("#map").classList.contains("map-base-sat"),i===1);
     assert(!one('img[src*="cartocdn"]'));
   }
   const action=(group,value)=>one('[data-filter="'+group+'"] [data-value="'+value+'"]').click();
   assert.equal(run("markerLayer.getLayers().length")+all(".il-bundle span").reduce((sum,n)=>sum+Number(n.textContent),0),162);
   const z=run("map.getZoom()");run("const cluster=Object.values(map._layers).find(l=>l.options?.icon?.options.className==='il-bundle');cluster.fire('click')");
   assert(run("map.getZoom()")>z);one(".il-home").click();
   one("#trip-toggle").click();assert.equal(count(),54);
   one("#filter-toggle").click();
   assert(one("#sidebar").classList.contains("open")&&!one("#options").hidden);
   assert.notEqual(d.activeElement,one("#search"));
   assert.equal(one("#filter-toggle").textContent.trim(),ru?"Фильтры":"Filters");
   one("#sidebar-close").click();assert(!one("#sidebar").classList.contains("open"));
   one("#sidebar-toggle").click();assert(one("#options").hidden);
   one("#refine").click();assert(!one("#options").hidden);
   action("type","mosaic");assert(count()>0&&count()<54);
   assert(one('.site-card[data-id="netanya-mosaic"]'));assert(!one('.site-card[data-id="kiryat-nordau"]'));
   action("level","local");assert(one('.site-card[data-id="netanya-mosaic"]'));
   const q=one('#search');q.value='נתניה';q.dispatchEvent(new w.Event("input"));assert.equal(count(),1);
   action("access","sea");assert.equal(count(),0);
   one("#reset-atlas").click();assert.equal(count(),162);assert(one("#options").hidden);
   one("#refine").click();action('access','sea');assert.equal(count(),3);
   one('#f-unesco').click();assert.equal(count(),0);
   one('#reset-atlas').click();assert.equal(count(),162);
   one("#order").value="alpha";one('#order').dispatchEvent(new w.Event("change"));
   assert(run('state.guide.order==="alpha"'));
   one(".il-home").click();
   one(".atlas-feature").click();assert.equal(w.location.hash,"#netanya");assert.equal(count(),162);
   assert.equal(one(".site-card").dataset.id,"netanya-mosaic");
   one(".atlas-feature").click();assert.equal(w.location.hash,"#site=netanya-mosaic");
   let url; w.navigator.clipboard={writeText:async x=>{url=x}};
   one("[data-share]").click();assert(url.includes("sites.html?lang=")&&url.endsWith("#site=netanya-mosaic"));
   const trip=Array.from(run('ILExplore.ids'));
   for(const id of trip){
     assert.equal(w.location.hash,"#site="+id);assert(!one(".il-story").hidden);
     one(".il-story button:last-child").click();
   }
   assert.equal(w.location.hash,"#site=netanya-mosaic");
   one('.il-story button').click();assert.equal(w.location.hash,"#site="+trip.at(-1));
   one(".il-story-map").click();assert.equal(w.location.hash,"#netanya");
   one(".il-home").click();assert.equal(w.location.hash,"");
   one("#sidebar-toggle").click();q.value="Netanya";q.dispatchEvent(new w.Event("input"));
   await new Promise(r=>setTimeout(r,370));assert.equal(count(),9);assert(run("map.getZoom()")>z);
   q.dispatchEvent(new w.KeyboardEvent("keydown",{key:"Enter"}));
   assert(!one("#sidebar").classList.contains("open"));
   console.log("Filters, 162 markers, search, zoom, 9 stops, share, return and clear OK",width);
  }else if(params.endsWith('#sharon')){
   assert.equal(one('#search').value,'');
   one('#sidebar-toggle').click();
   let q=one('#search');q.value='A-8215';q.dispatchEvent(new w.Event("input"));
   assert.equal(all('.site-card').length,9);
   one('[data-id="ibreika-villa"]').click();
   one('[data-il-panel="research"]').click();
   assert.equal(all('.il-plan circle').length,7);
   one('.il-plan svg a[data-il-id="ibreika-oil"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));
   assert.equal(w.location.hash,'#site=ibreika-oil&q=A-8215');
   assert(one('.il-scroll[data-il-content="research"]').hidden===false);
   one('.leaflet-popup-close-button').click();
   assert.equal(w.location.hash,'#sharon&q=A-8215');
   q.value=ru?'Ибрейка':'Ibreika';q.dispatchEvent(new w.Event("input"));assert.equal(all('.site-card').length,18);
   q.value='';q.dispatchEvent(new w.Event("input"));assert.equal(all('.site-card').length,162);
   one('#pf-none').click();assert.equal(all('.site-card').length,0);
   one('.pf-row[data-id="byzantine"]').click();assert.equal(all('.site-card').length,108);
   one('#pf-all').click();assert.equal(all('.site-card').length,162);
   console.log('Sharon zoom, search, era counts and reset OK',one('#count').textContent);
  }else if(params.endsWith('#hefer')){
   assert(one("#count").textContent.includes("· 8 "));
   const q=one("#search");
   const search=s=>{q.value=s;q.dispatchEvent(new w.Event("input"));return all(".site-card").length};
   assert.equal(search("HERACL"),1);
   one('[data-id="tel-ishqaf"]').click();
   assert(one(".il-figure").href.endsWith("3861-5.jpg"));
   one(".leaflet-popup-close-button").click();
   assert.equal(search("A-6056"),1);
   one('[data-id="mikhmoret-road"]').click();
   one('[data-il-id="tel-mikhmoret"]').click();
   assert.equal(w.location.hash,"#site=tel-mikhmoret");
   one('a[data-il-focus="hefer"]').click();
   assert.equal(w.location.hash,"#hefer");
   assert.equal(search("ינוב"),1);
   one('[data-id="yanuv-winepress"]').click();
   assert(one(".il-access").textContent.includes(ru?"Только в архиве":"Archive only"));
   assert(!one(".il-map"));
   one(".leaflet-popup-close-button").click();
   assert.equal(search("כפר יונה"),2);
   one('[data-id="kfar-yona-olive"]').click();
   one('[data-il-id="kfar-yona-fire"]').click();
   assert.equal(w.location.hash,"#site=kfar-yona-fire&"+new URLSearchParams({q:"כפר יונה"}));
   console.log("Emek Hefer, harbour, archive and Kfar Yona OK",width);
  }else if(params.endsWith('#waterworks')){
   assert(one("#count").textContent.includes("· 5 "));
   assert.equal(one(".site-card").dataset.id,"taninim-dam");
   one('[data-id="taninim-dam"]').click();
   assert(one(".il-credit").textContent.includes("CC BY-SA 4.0"));
   assert(one('a[href*="taninim-stream-nature-reserve"]'));
   one('[data-il-id="caesarea-lower-aqueduct"]').click();
   assert.equal(w.location.hash,"#site=caesarea-lower-aqueduct");
   one('a[data-il-focus="waterworks"]').click();
   assert.equal(w.location.hash,"#waterworks");
   one('[data-id="jisr-pipe"]').click();
   one('[data-il-id="caesarea-high-aqueduct"]').click();
   assert.equal(w.location.hash,"#site=caesarea-high-aqueduct");
   console.log("Dam, aqueducts and water collection OK",width);
  }else if(params.endsWith('#kfar-saba')){
   assert.equal(one(".site-card").dataset.id,"kfar-saba-garden");
   assert(all(".site-card").slice(0,6).every(el=>el.dataset.id.startsWith("kfar-saba-")));
   assert(one("#count").textContent.includes("· 6 "));
   const q=one("#search");
   const search=s=>{q.value=s;q.dispatchEvent(new w.Event("input"));return all(".site-card").length};
   assert.equal(search("כפר סבא"),6);
   assert.equal(search(ru?"Кфар-Саба":"Kefar Sava"),6);
   assert.equal(search("A-3425"),1);
   one('[data-id="kfar-saba-weight"]').click();
   assert(!one(".il-map"));assert(one('.il-figure').href.endsWith("3513-6.jpg"));
   one('.il-jump[data-il-id="kfar-saba-garden"]').click();
   assert.equal(w.location.hash,"#site=kfar-saba-garden");
   assert.equal(q.value,"");
   assert(one('[data-il-content="overview"] a[href*="kfar-saba-museum.org"]'));
   assert(one(".popup-access").textContent.includes("23"));
   one('a[data-il-focus="kfar-saba"]').click();assert.equal(w.location.hash,"#kfar-saba");
   assert.equal(search("Kfar Saba"),6);
   one('[data-filter="access"] [data-value="visit"]').click();
   assert.equal(all(".site-card").length,1);assert.equal(one(".site-card").dataset.id,"kfar-saba-garden");
   console.log("Kfar Saba, glass weight, garden, museum and travel filter OK",width);
   one("#reset-atlas").click();
   await checkFilterView();
  }else if(params.endsWith('#ibreika')){

   assert.equal(all('.site-card').length,162);
   assert(one('[data-id="eyal-bronze-a"]'));
   let q=one('#search');
   function search(s){q.value=s;q.dispatchEvent(new w.Event("input"));return all('.site-card').length;}
   assert.equal(search('A-821'),0);
   assert.equal(search('A-8215'),9);
   assert.equal(search('A-7497'),4);
   assert.equal(search('A-8255'),3);
   assert.equal(search('B-255'),1);
   one('[data-id="ibreika-dinars"]').click();
   assert(one('.popup-title').textContent.includes(ru?'динары':'dinars'));
   one('.il-jump[data-il-id="ibreika-press-bed"]').click();
   assert.equal(w.location.hash,'#site=ibreika-press-bed');
   assert.equal(q.value,'');
   assert.equal(one('a.il-focus').dataset.ilFocus,'ibreika');
   one('a.il-focus').click();
   assert.equal(w.location.hash,'#ibreika');
   assert.equal(all('.site-card').length,162);
   one('[data-id="ibreika-pebbles"]').click();
   one('[data-il-panel="research"]').click();
   assert.equal(all('.il-plan circle').length,3);
   one('.il-plan svg a[data-il-id="ibreika-flint-d"]').dispatchEvent(new w.MouseEvent("click",{bubbles:true,cancelable:true}));
   assert.equal(w.location.hash,'#site=ibreika-flint-d');
   assert.equal(one('.il-scroll[data-il-content="research"]').hidden,false);
   one('.leaflet-popup-close-button').click();
   assert.equal(w.location.hash,'#ibreika');
   console.log('Ibreika',width,ru?'ru':'en','permit search, all excavations, sketch and return OK');
  }else if(params.endsWith('#netanya')){

   assert.equal(all('.site-card').length,162);
   const q=one('#search');q.value='A-4093';q.dispatchEvent(new w.Event("input"));
   assert.equal(all('.site-card').length,1);
   one('[data-id="kiryat-nordau"]').click();
   assert(one('.popup-title').textContent.includes(ru?'купель':'font'));
   one('.il-jump[data-il-id="netanya-mosaic"]').click();
   assert.equal(w.location.hash,'#site=netanya-mosaic');
   assert.equal(q.value,'');
   assert.equal(all('.site-card').length,162);
   one('[data-il-panel="research"]').click();
   assert(one('.il-detail').textContent.includes('1472-2013'));
   assert(one('a[href*="s=9002"]'));
   assert.equal(one('.il-scope').textContent,ru?'Место показа':'Display location');
   one('.il-evidence summary').click();
   assert(one('.il-evidence').open && all('.il-evidence a').length===2);
   assert(!one('.il-scope').closest('.popup-body').querySelector('.il-bibliography-links')); // There is a shared sign, not a shared excavation paper.
   one('.leaflet-popup-close-button').click();
   assert.equal(w.location.hash,'#netanya');
   console.log('Netanya A-4093 → garden and sign OK');
  }else if(params.includes('#site=eyal-bronze-a')){
   one('[data-il-panel="research"]').click();
   one('.il-bibliography-links summary').click();
   assert.equal(all('.il-bibliography-links li').length,3);
   assert(one('.il-bibliography-links').open);
   one('.il-bibliography-links [data-il-id="ibreika-east-c"]').click();
   assert.equal(w.location.hash,'#site=ibreika-east-c');
   assert(!one('[data-il-content="research"]').hidden);
   assert(one('.il-bibliography-links [data-il-id="eyal-bronze-a"]'));
   assert.equal(all('.il-plan circle').length,2);
   console.log('One paper, two sites, four records, reciprocal links OK',width);
  }else if(params.includes('#site=jaljuliya-acheulian')){
   one('[data-il-panel="research"]').click();
   assert(!one('.il-evidence').open);
   one('.il-evidence summary').click();
   assert(one('.il-evidence').textContent.includes(ru?'Открытый вопрос':'Open question'));
   assert(one('.il-evidence').textContent.includes('195'));
   assert.equal(all('.il-evidence a[href*="journals.plos.org"]').length,3);
   assert.equal(all('.il-source[href*="journals.plos.org"]').length,2);
   console.log('Jaljulia dates, uncertainty and source links OK',width);
  }else if(params.includes('#site=tel-afar-basilica')){
   assert(one('.popup-title').textContent.includes(ru?'базилика':'basilica'));
   assert(one('.il-locator').textContent.includes(ru?'холма':'hill'));
   assert(!one('.il-map'));
   console.log('Tel Afar direct OK');
  }else{
   assert.equal(all('.site-card').length,162);
   assert.equal(all('.il-plan circle').length,2);
   console.log('Direct link',one('.popup-title').textContent,one('#count').textContent);
  }
 }else if(page==='villas.html'){
   assert.equal(all('.site-card').length,42);
   assert(!one('.popup-view')); assert(one('.popup-title').textContent.includes(ru?'Ибрейка':'Ibreika'));
   assert(one('#f-villa')&&one('#search'));
   console.log('Villa map',one('.popup-title').textContent,one('#count').textContent);
   assert(one(".atlas-feature").href.endsWith("#netanya"));
   let url; w.navigator.clipboard={writeText:async x=>{url=x}};
   one("[data-share]").click();
   assert(url.includes("villas.html?") && url.endsWith("#ibreika-villa"));
   one("#filter-toggle").click();assert(!one("#options").hidden);
   assert(!one("#sidebar").inert && d.activeElement!==one("#search"));
   await checkFilterView();
 }else if(page==="index.html"){
   assert(!one("#map")&&!one('script[src*="app.js"]'));
   assert(one(".start a").href.includes('sites.html?lang='+(ru?'ru':'en')));
   assert(one(".start a:last-child").href.endsWith('#visit'));
   assert.equal(all(".chapter").length,6);
   for(const a of all(".chapter")){
     const key=new URL(a.href).hash.slice(1);
     assert.equal(new URL(a.href).searchParams.get("area"),key);
     assert.equal(parseInt(a.querySelector("small").textContent,10),run("IL_HOME_INDEX.areas["+JSON.stringify(key)+"]"));
   }
   assert(all(".chapter")[1].href.endsWith("#kfar-saba"));
   assert(one(".beersheba-entry").href.includes("beersheba.html?lang="));
   assert(one(".akko-entry").href.includes("akko.html?lang="));
   assert.equal(one("#atlas-filter").textContent.trim(),ru?"Фильтры":"Filters");
   one("#atlas-filter").click();assert(one("#atlas-options").open);
   const choose=(group,value)=>one('[data-filter="'+group+'"] [data-value="'+value+'"]').click();
   choose("access","visit");choose("type","mosaic");choose("level","local");
   const result=new URL(one("#show-results").href);
   assert.equal(result.pathname,"/sites.html");
   assert.equal(result.searchParams.get("access"),"visit");
   assert.equal(result.searchParams.get("type"),"mosaic");
   assert.equal(result.searchParams.get("level"),"local");
   assert(one("#show-results").textContent.endsWith("· 9"));
   one("#home-era").value="byzantine";one("#home-era").dispatchEvent(new w.Event("change"));
   assert(one("#show-results").href.includes("era=byzantine"));
   choose("level","detail");assert(!one("#show-results").hasAttribute("href"));
   one("#clear-options").click();assert(one("#show-results").textContent.endsWith("· 162"));
   one("#dismiss-filters").click();assert(!one("#atlas-options").open);
   assert(one('.chapter').href.endsWith("#netanya"));
   assert(one('.nav-tabs [data-nav=villas]').href.includes("villas.html"));
   assert(one('#nav-menu [data-nav=villas]').textContent.includes(ru?'Виллы и виды':'Villas & views'));
   assert(one('h1').textContent.includes(ru?"Израиля":"Israel"));
   run('VRNav.setLang("'+(ru?'en':'ru')+'")');
   assert(one('h1').textContent.includes(ru?"Israel":"Израиля"));
   console.log('Landing, language and explicit villa menu OK');
 }else assert.equal(one('#tl-stream').children.length,14);
 assert.equal(errors.length,0);
 w.close();
}
module.exports=load;
if(require.main===module)(async()=>{
 const matrix=[['ru',384],['en',1280]];
 if(process.env.ATLAS_MATRIX==='full')matrix.push(['ru',1280],['en',384],['ru',880],['en',881]);
 for(const [lang,width] of matrix){
  for(const [page,hash] of [['beersheba.html',''],['beersheba.html','#ref-bsOger'],['sites.html','#site=bs-hankin'],['sites.html','#beersheba'],['akko.html','#ref-akQuay'],['sites.html','#site=akko-quay'],['sites.html','#akko'],['sites.html','#sharon'],['sites.html','#hefer'],['sites.html','#waterworks'],['sites.html','#kfar-saba'],['sites.html','#ibreika'],['sites.html','#netanya'],['sites.html','#site=eyal-bronze-a'],['sites.html','#site=jaljuliya-acheulian'],['sites.html','#site=tel-afar-basilica'],['villas.html','#ibreika-villa'],['index.html',''],['sites.html',''],['sites.html','#visit'],['sites.html','&access=visit&level=local&type=mosaic'],['sites.html','#site=bet-eliezer-pool'],['timeline.html','']])await load(page,'?lang='+lang+'&vr='+release+hash,width);
 }
 console.log('All UI flows passed')
})().catch(e=>{console.error(e);process.exit(1)});
