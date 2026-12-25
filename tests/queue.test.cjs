"use strict";

const {test} = require("node:test");
const assert = require("node:assert/strict");
const {review,queue} = require("../scripts/check-queue.cjs");
const plan = {base:"main", owner:"test", files:["a","b"], objects:{added:["atlas:x"],changed:[],removed:[]}};

test("earlier reservation owns even a planned path, not all work in a region", () => {
  const [first, second, third] = review([
    {number:3,files:["c"],plan:{...plan,files:["c"],base:"old"}},
    {number:1,files:["a"],plan},
    {number:2,files:["b"]}
  ],"main");
  assert.deepEqual(first.waitingFor,[]);
  assert.deepEqual(second.waitingFor,[{number:1,files:["b"],objects:[]}]);
  assert.deepEqual(second.warnings,["missing or invalid plan"]);
  assert.deepEqual(third.waitingFor,[{number:1,files:[],objects:["atlas:x"]}]);
  assert.deepEqual(third.warnings,["stale plan base"]);
});

test("read-only queue uses GitHub's PR diff, includes old paths on rename and checks plan blobs",async () => {
  const proposal = {...plan,files:["changes/test.json","future"]};
  const responses = {
    "/branches/main":{commit:{sha:"main"}},
    "/pulls?state=open&base=main&per_page=100&page=1":[
      {number:2,head:{sha:"b"},draft:true},{number:1,head:{sha:"a"},draft:true}],
    "/pulls/1/files?per_page=100&page=1":[{filename:"changes/test.json",status:"added",sha:"abc"}],
    "/git/blobs/abc":{content:Buffer.from(JSON.stringify(proposal)).toString("base64")},
    "/pulls/2/files?per_page=100&page=1":[{filename:"new",previous_filename:"future",status:"renamed"}]
  };
  const report = await queue(route => responses[route]);
  assert.equal(report[0].owner,"test");
  assert.deepEqual(report[1].waitingFor[0].files,["future"]);
});
