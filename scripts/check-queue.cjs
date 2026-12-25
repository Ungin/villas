"use strict";

const assert = require("node:assert/strict");
const {overlaps} = require("./check-change.cjs");

// Never check out another agent's branch. Only compare proposed and actual scope.
function review(rows, main) {
  const ordered = [...rows].sort((a,b) => a.number - b.number);
  const scopes = [];
  return ordered.map(row => {
    const {number, plan, files, head, draft} = row;
    const warnings = [];
    if (!plan) warnings.push("missing or invalid plan");
    if (plan && plan.base !== main) warnings.push("stale plan base");
    if (plan && files.some(file => !plan.files.includes(file))) warnings.push("undeclared paths");
    const scope = {files:[...new Set([...files, ...(plan?.files ?? [])])], objects:plan?.objects ?? {}};
    const waitingFor = [];
    for (const earlier of scopes) {
      const common = overlaps(scope, earlier.scope);
      if (common.files.length || common.objects.length) waitingFor.push({number:earlier.number,...common});
    }
    scopes.push({number,scope});
    return {number,head,draft,owner:plan?.owner ?? null,warnings,waitingFor};
  });
}

function reader(repo, token) {
  assert(/^[\w.-]+\/[\w.-]+$/.test(repo));
  const headers = {Accept:"application/vnd.github+json"};
  if (token) headers.Authorization = "Bearer " + token;
  return async route => {
    const res = await fetch("https://api.github.com/repos/" + repo + route,
      {headers, redirect:"error", signal:AbortSignal.timeout(20000)});
    if (!res.ok) throw Error("GitHub " + res.status + " on " + route);
    return res.json();
  };
}

async function queue(api) {
  async function pages(route) {
    const list = [];
    for (let page = 1; ; page++) {
      const items = await api(route + (route.includes("?") ? "&" : "?") + "per_page=100&page=" + page);
      list.push(...items);
      if (items.length < 100) return list;
    }
  }
  const main = (await api("/branches/main")).commit.sha;
  const rows = [];
  for (const pr of await pages("/pulls?state=open&base=main")) {
    const changed = await pages("/pulls/" + pr.number + "/files");
    assert(changed.length < 3000, "Review the truncated GitHub diff manually");
    const files = changed.flatMap(f => f.previous_filename ? [f.previous_filename,f.filename] : [f.filename]);
    const proposals = changed.filter(f => f.status === "added" && /^changes\/[a-z][a-z0-9-]+\.json$/.test(f.filename));
    let plan;
    if (proposals.length === 1) {
      const blob = await api("/git/blobs/" + proposals[0].sha);
      try {
        const p = JSON.parse(Buffer.from(blob.content,"base64").toString("utf8"));
        if (Array.isArray(p.files) && p.files.every(f => typeof f === "string") &&
            p.objects && ["added","changed","removed"].every(k => Array.isArray(p.objects[k]) &&
              p.objects[k].every(x => typeof x === "string"))) plan = p;
      } catch (err) {
        if (!(err instanceof SyntaxError)) throw err;
      }
    }
    rows.push({number:pr.number,head:pr.head.sha,draft:pr.draft,files,plan});
  }
  return review(rows, main);
}

if (require.main === module) {
  const {GITHUB_REPOSITORY, GITHUB_TOKEN, ATLAS_PR, ATLAS_HEAD} = process.env;
  queue(reader(GITHUB_REPOSITORY || "Ungin/villas", GITHUB_TOKEN)).then(report => {
    // A single JSON line keeps PR-supplied strings out of workflow commands.
    console.log(JSON.stringify(report));
    if (ATLAS_PR) {
      const current = report.find(row => row.number === Number(ATLAS_PR));
      assert(current && current.head === ATLAS_HEAD, "PR head moved or is missing");
      assert(!current.waitingFor.length, "Earlier PR has overlapping scope");
      assert(!current.warnings.length, "Check the current proposal");
    }
  }).catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = {queue, review};
