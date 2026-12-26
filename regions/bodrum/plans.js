"use strict";
// Bargfeldt, report 2023 fig. 1. Grid intersections on PDF p.3 rendered at 1224 × 1584.
// Forward transverse Mercator for the small area near the 27° central meridian.
// Assume WGS84, UTM zone 35N. Invert locally by iteration.
function grid(lat, lon) {
  const r = Math.PI/180, p = lat*r, e = 0.00669437999014, a = 6378137;
  const n = a/Math.sqrt(1-e*Math.sin(p)**2), t = Math.tan(p)**2, c = e/(1-e)*Math.cos(p)**2;
  const x = (lon-27)*r*Math.cos(p);
  const m = a*((1-e/4-3*e**2/64-5*e**3/256)*p
    -(3*e/8+3*e**2/32+45*e**3/1024)*Math.sin(2*p)
    +(15*e**2/256+45*e**3/1024)*Math.sin(4*p)-35*e**3/3072*Math.sin(6*p));
  return [500000+.9996*n*(x+(1-t+c)*x**3/6), .9996*(m+n*Math.tan(p)*(x*x/2+(5-t+9*c+4*c*c)*x**4/24))];
}
function toWgs84([east,north]) {
  let lat=37, lon=27.42;
  for(let i=0;i<5;i++) {
    const [e,n]=grid(lat,lon);
    lat+=(north-n)/111000;
    lon+=(east-e)/89000;
  }
  return [lat,lon];
}

// The public drawing uses only the readings already documented for v68.
// The regional projection is local to this sheet, not a default for other sites.
function bodrumPlans(atlas, refs, subjects, overlay) {
  const sites = new Map(atlas.sites.map(s => [s.id,s]));
  const sources = new Map(Object.entries(refs).map(([key,[label,url]]) => [key,{label,url}]));
  const tomb = sites.get("asarlik-necropolis").bibliography.find(r => r.ref.startsWith("Carstens"));
  sources.set("carstens",{label:tomb.ref,url:tomb.url});
  // Vici 28650 and the road fork in the 2011 map, as documented in termera.md.
  const [lat,lon] = sites.get("termera").coords;
  const sheets = [
    {id:"hal-2023",method:"grid",source:"halReport",locator:"Fig. 1 · PDF 3",
      size:[1224,1584],crs:"EPSG:32635",assumed:true,digits:5,toWgs84,
      marks:[{xy:[468,940],en:[536500,4100000]}, {xy:[995,940],en:[539000,4100000]},
        {xy:[468,1257],en:[536500,4098500]}]},
    {id:"termera-2011",method:"anchor",source:"termeraPlan",locator:"Harita 2 · 264 · PDF 265",
      size:[845,1097],digits:4,metresPerPixel:500/243,northUp:true,metresPerDegree:[111000,89010],
      anchor:{xy:[170,345],position:[lat-37/.5243/111000,lon+15/.5243/89010]}},
    {id:"termera-2012",method:"generalized",source:"termeraTowers",locator:"Fig. 1 · PDF 4"},
    {id:"asarlik-a",method:"unplaced",source:"carstens",locator:"Fig. 4 · PDF 5"}
  ];
  const nodes = [{id:"hal",kind:"site"},{id:"termera",kind:"site",card:"termera"},
    {id:"asarlik",kind:"area",card:"asarlik-necropolis"}];
  const links = [], features = [];
  function add(id,kind,card,parent,feature) {
    const subject = kind + ":tr:" + id;
    nodes.push({id:subject,kind,card});
    links.push({from:subject,type:"partOf",to:parent});
    features.push({id,subject,...feature});
  }
  function trace(id,card,title,ink,source,shape,paths) {
    add(id,"structure",card,"hal",{sheet:"hal-2023",period:"classical",title,ink,source,shape,paths});
  }
  trace("wall","hal-myndos",{ru:"Западная стена",en:"Western wall",tr:"Batı suru"},"#ffb66d","halWall","line",
    [[[503,1205],[515,1203],[516,1176],[526,1132]],[[530,1119],[539,1101],[577,1044],[605,998],[646,1001],[665,1009]]]);
  trace("street","hal-myndos",{ru:"Главная улица",en:"Main street",tr:"Ana cadde"},"#76eef7","halMaus","line",
    [[[527,1125],[685,1116],[737,1113]]]);
  trace("terrace","hal-mausoleum",{ru:"Терраса Мавзолея",en:"Mausoleum terrace",tr:"Mausoleion terası"},
    "#ffe379","halMaus","polygon",[[[685,1116],[736,1113],[737,1135],[686,1138]]]);

  // Keep the three coarse cemetery sectors separate from the anchored drawing.
  const sectors = {bend:[72,290],south:[133,331],upper:[207,290],near:[211,346],east:[365,328],
    ridge:[393,685],farm:[517,684],watch:[644,851],far:[702,889]};
  const zone = {shape:"zone",period:"undated",ink:"#ffdd90"};
  for (const [key,xy] of Object.entries(sectors)) {
    const id = "termera-" + key;
    add(id,"area",id,"termera",{...zone,xy,sheet:"termera-2011",
      radius:["bend","south","upper","near"].includes(key) ? 55 : 100});
  }
  for (const id of ["termera-sw","termera-s","termera-se"]) {
    add(id,"area",id,"asarlik",{...zone,sheet:"termera-2012",radius:200,centre:sites.get(id).coords});
  }
  add("tomb-a","structure","asarlik-necropolis","asarlik",{period:"undated",shape:"none",sheet:"asarlik-a"});
  const region = "bodrum";
  const graph = subjects.graph({region,nodes,links},sites.keys());
  const data = overlay.compile({region,sheets,features},{graph,sources,periods:atlas.periods.map(p=>p.id)});
  const symbols = [["hal-myndos",527,1125],["hal-mausoleum",725,1118],["hal-theatre",677,1065],
    ["hal-hospital",820,1062],["hal-salmakis",668,1300]];
  const checks = overlay.compare(data.plans.get("hal-2023").project,
    symbols.map(([id,x,y])=>({id,xy:[x,y],reference:sites.get(id).coords})), (a,b)=>{
      const [e,n]=grid(...a), [x,y]=grid(...b);
      return Math.hypot(e-x,n-y);
    });
  return {...data,graph,checks};
}

if (typeof module !== "undefined") module.exports = {bodrumPlans,grid,toWgs84};
