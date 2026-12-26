// Independent pixel-to-grid baseline from v68 for regression checks.
const {grid,toWgs84}=require("../../regions/bodrum/plans.js");
function readPlan([x,y]) {
  const east=536500+(x-468)*2500/527, north=4100000-(y-940)*1500/317;
  const [lat,lon]=toWgs84([east,north]);
  return [+lat.toFixed(5),+lon.toFixed(5)];
}
module.exports={readPlan,grid};
