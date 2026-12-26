"use strict";

const {catalogue} = require("./catalogue.cjs");
const metadata = require("./metadata.cjs");
const access = require("./access.cjs");
const cache = require("./cache.cjs");

const runtime = require("./runtime.js");

module.exports = {catalogue, ...runtime, ...metadata, ...access, ...cache};
