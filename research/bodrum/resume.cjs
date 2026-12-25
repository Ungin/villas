// Read-only research handoff. Run from any directory with Node.js.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = name => fs.readFileSync(path.join(__dirname, name), "utf8");
const { updated, workLimitPerStage: limit, stages } = JSON.parse(read("checkpoint.json"));
const sources = read("_sources.md").split(/^## /m).flatMap(section => section.split(/^### /m).slice(1));
const catalogue = new Set(sources.filter(s => /\]\(https?:\/\//.test(s)).map(s => s.split("\n")[0]));
assert.equal(catalogue.size, sources.length, "Повтор идентификатора или нет ссылки в библиографии");
assert.equal(limit, 10, "Утверждённый лимит на этап — 10 работ");
assert(stages.length >= 7, "Нужны шесть базовых этапов и проверка окрестностей Термеры");
const current = stages.findIndex(s => s.status !== "reviewed");
console.log("Бодрум ·", updated);
for (const [i, stage] of stages.entries()) {
  const { id, area, status, reviews, claims = [], open = [], next } = stage;
  assert.equal(id, i + 1);
  assert.equal(status, current < 0 || i < current ? "reviewed" : i === current ? "active" : "queued", area);
  assert(next?.trim(), area);
  if (stage.dossier) read(stage.dossier);
  const works = new Set(reviews.map(r => r.work));
  assert.equal(works.size, reviews.length, "Повтор работы в этапе " + id);
  assert(works.size <= limit, "Превышен лимит этапа " + id);
  if (status === "queued") {
    assert(!works.size && !claims.length, area);
    continue;
  }
  if (status === "reviewed") assert(works.size, area);
  for (const r of reviews) {
    assert(catalogue.has(r.work), "Нет источника " + r.work);
    assert(["abstract", "excerpt", "full"].includes(r.scope) && r.locator?.trim(), r.work);
  }
  console.log(id, area, status, works.size + "/" + limit);
  const bases = new Set();
  for (const { basis } of reviews) {
    if (!basis) continue;
    if (bases.has(basis)) console.log("  Общий первоисточник, считать один раз —", basis);
    bases.add(basis);
  }
  for (const c of claims) {
    assert(c.subject && c.field && c.value != null && c.evidence?.length, c.subject);
    for (const key of c.evidence) assert(works.has(key), "Нет проверки " + key);
    console.log("  ✓", c.subject, c.field, JSON.stringify(c.value), c.qualifier || "", c.evidence.join(", "));
  }
  for (const q of open) console.log("  ?", q);
  if (status === "active") {
    for (const r of reviews) console.log("  •", r.work, r.scope, r.locator);
    console.log("Осталось работ", limit - works.size);
    console.log(works.size === limit ? "Стоп. Записать пробелы, новых работ не брать." : next);
  }
}
if (current < 0) console.log("Все обзоры завершены. Проверить готовность карточек отдельно.");
