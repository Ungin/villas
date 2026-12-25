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
function readPlan([x,y]) {
  const east=536500+(x-468)*2500/527, north=4100000-(y-940)*1500/317;
  let lat=37, lon=27.42;
  for(let i=0;i<5;i++) {
    const [e,n]=grid(lat,lon);
    lat+=(north-n)/111000;
    lon+=(east-e)/89000;
  }
  return [+lat.toFixed(5),+lon.toFixed(5)];
}
module.exports={readPlan,grid};
