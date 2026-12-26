"use strict";

// A card can describe several structures. A structure can exist in the
// research graph without a separate marker or a published position.
const StrataSubjects = (() => {
  const kinds = ["site", "area", "excavation", "structure", "room", "find", "repository"];
  const places = ["site", "area", "structure", "room"];
  const rules = {
    partOf: {area:["site","area"], structure:["site","area","structure"], room:["structure","room"]},
    investigates: {excavation:places},
    foundAt: {find:[...places, "excavation"]},
    heldAt: {find:["repository"]}
  };
  function graph({region, nodes, links}, cards) {
    if (!region || typeof region !== "string" || !Array.isArray(nodes) || !Array.isArray(links))
      throw TypeError("Missing region, nodes or links");
    const ids = new Map(), outgoing = new Map(), incoming = new Map();
    const known = new Set(cards);
    function get(id) {
      if (!ids.has(id)) throw Error("Unknown subject " + id);
      return ids.get(id);
    }
    for (const node of nodes) {
      const {id, kind, card} = node;
      if (typeof id !== "string" || !/^[a-z][a-z0-9:._-]*$/.test(id) || ids.has(id))
        throw Error("Invalid or duplicate subject " + id);
      if (!kinds.includes(kind)) throw Error("Unknown kind " + kind);
      if (card !== undefined && !known.has(card)) throw Error("Unknown card " + card);
      ids.set(id, node);
      outgoing.set(id, []);
      incoming.set(id, []);
    }
    for (const edge of links) {
      const {from, to, type} = edge;
      const a = get(from), b = get(to);
      if (from === to || !Object.hasOwn(rules, type) || !rules[type][a.kind]?.includes(b.kind))
        throw Error("Invalid relationship " + [from,type,to].join(" "));
      const peers = outgoing.get(from).filter(e => e.type === type);
      if (peers.some(e => e.to === to) || (peers.length && type !== "investigates"))
        throw Error("Duplicate or conflicting relationship " + from);
      outgoing.get(from).push(edge);
      incoming.get(to).push(edge);
    }
    const checked = new Set();
    function ancestors(id) {
      const chain = [], seen = new Set([id]);
      let parent;
      while ((parent = outgoing.get(id).find(e => e.type === "partOf"))) {
        id = parent.to;
        if (seen.has(id)) throw Error("Containment cycle " + id);
        seen.add(id);
        chain.push(get(id));
      }
      return chain;
    }
    for (const id of ids.keys()) {
      if (checked.has(id)) continue;
      for (const parent of ancestors(id)) checked.add(parent.id);
    }
    return {region, get, ancestors(id) {get(id); return ancestors(id);},
      related(id, type, reverse = false) {
        get(id);
        if (!Object.hasOwn(rules,type)) throw Error("Unknown relationship " + type);
        const edges = (reverse ? incoming : outgoing).get(id);
        return edges.filter(e => e.type === type).map(e => get(reverse ? e.from : e.to));
      },
      checkEvidence(journal) {
        if (journal.region !== region) throw Error("Different evidence region");
        for (const subject of journal.subjects) {
          if (get(subject.id).card !== subject.site) throw Error("Evidence card mismatch " + subject.id);
        }
      }
    };
  }
  return {graph};
})();
if (typeof module !== "undefined") module.exports = StrataSubjects;
