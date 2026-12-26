"use strict";

module.exports = {
  version: require("./package.json").version,
  publications: require("./publications/index.cjs"),
  localization: require("./localization.cjs"),
  archaeology: require("./archaeology.cjs"),
  card: require("./card.js"),
  map: require("./map.js"),
  site: require("./site.cjs")
};
