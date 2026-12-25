"use strict";

const {createHash} = require("node:crypto");

const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const text = value => typeof value === "string" && value.trim().length > 0;
function day(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
function https(value) {
  try {
    if (!text(value)) return false;
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

// A publisher's current journal policy is evidence for review, never a file grant.
// Dates are UTC calendar days. The last day of a grant is inclusive.
function decide(resource, {scope, asOf} = {}) {
  const deny = reason => ({cache:false, reason});
  if (!resource?.url) return deny("no-url");
  if (resource.availability !== "available")
    return deny(["restricted","unavailable"].includes(resource.availability) ? resource.availability : "unverified");
  if (!["private-research","public-noncommercial","public-commercial"].includes(scope) || !day(asOf))
    return deny("invalid-request");
  if (resource.kind !== "pdf" || !https(resource.url) ||
      !Number.isSafeInteger(resource.bytes) || resource.bytes <= 0 ||
      !/^[a-f0-9]{64}$/.test(resource.sha256)) return deny("unverified-file");
  if (!day(resource.checked) || resource.checked > asOf ||
      !day(resource.recheckBy) || resource.recheckBy < asOf) return deny("recheck");
  const grant = resource.grant;
  if (!grant || grant.status !== "verified" || !text(grant.license) ||
      !text(grant.reviewer) || !text(grant.attribution) || !https(grant.evidence)) return deny("rights");
  if (grant.url !== resource.url || grant.sha256 !== resource.sha256) return deny("different-file");
  if (!Array.isArray(grant.scopes) || !grant.scopes.includes(scope)) return deny("scope");
  if (!day(grant.reviewed) || grant.reviewed > asOf ||
      !day(grant.validThrough) || grant.validThrough < asOf) return deny("grant-date");
  return {cache:true, reason:"verified", scope, attribution:grant.attribution,
    license:grant.license, evidence:grant.evidence};
}

// No network or filesystem. Input bytes are supplied by a caller that already holds them.
// A fresh decision is required for each intended use, even when bytes are identical.
function authorizedCopy(resource, request, bytes) {
  const decision = decide(resource, request);
  if (!decision.cache) throw Error(decision.reason);
  if (!Buffer.isBuffer(bytes) || bytes.length !== resource.bytes || hash(bytes) !== resource.sha256)
    throw Error("content-mismatch");
  return {...decision, url:resource.url, sha256:resource.sha256, bytes:Buffer.from(bytes)};
}

module.exports = {decide, authorizedCopy};
