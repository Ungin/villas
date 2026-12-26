"use strict";

module.exports = {
  version: require("./package.json").version,
  publications: require("./publications/index.cjs"),
  localization: require("./localization.cjs"),
  archaeology: require("./archaeology.cjs"),
  evidence: require("./evidence.cjs"),
  subjects: require("./subjects.js"),
  overlay: require("./overlay.js"),
  card: require("./card.js"),
  timeline: require("./timeline.js"),
  map: require("./map.js"),
  site: require("./site.cjs")
};
