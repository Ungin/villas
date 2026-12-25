"use strict";
const ATLAS = {
  map: "pontus.html",
  periods: PONTUS_PERIODS,
  sites: PONTUS_SITES,
  images: typeof PONTUS_IMAGES === "undefined" ? {} : PONTUS_IMAGES,
  horizon: PONTUS_HORIZON,
  scythians: true,
  shapes: { city: "circle", settlement: "circle", harbor: "circle", fortress: "square", necropolis: "diamond", sanctuary: "tri", kurgan: "kurgan" }
};
