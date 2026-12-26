"use strict";

module.exports = {
  version: require("./package.json").version,
  publications: require("./publications/index.cjs"),
  localization: require("./localization.cjs"),
  map: require("./map.js"),
  site: require("./site.cjs")
};
