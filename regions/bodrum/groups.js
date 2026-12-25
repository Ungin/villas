"use strict";
// Ordered from settlements to individual complexes. A name represents a set of
// catalogue records, never a new find or a fabricated centroid. The first visible
// member supplies the pin. Children become eligible at the parent's split zoom.
const BODRUM_GROUPS = (() => {
  const areaIds = (area, first) => [first, ...BODRUM_SITES
    .filter(s => s.area===area && s.id!==first).map(s=>s.id)];
  const group = (split, ru, en, ids) => ({split, name:{ru,en}, ids});
  const rules = [
    group(14,"Галикарнас","Halicarnassus",areaIds("hal","hal-mausoleum")),
    group(14,"Минд","Myndos",areaIds("myndos","myndos")),
    group(14,"Педаса","Pedasa",areaIds("pedasa","pedasa-acropolis")),
    group(14,"Термера","Termera",TERMERA_PLAN),
    group(16,"Термера · акрополь","Termera · acropolis",TERMERA_HILL),
    group(15,"Башня и усадьба","Tower and farm",["termera-watch","termera-far"]),
    group(17,"Термера · акрополь","Termera · acropolis",["termera","asarlik-necropolis"]),
    group(15,"Гериш","Geriş",["geris-burgaztepe","geris-press"]),
    group(15,"Коюнбаба","Koyunbaba",["koyunbaba-quarry","koyunbaba-dock"]),
    group(15,"Кале-Йыкыгы","Kale Yıkığı",["madnasa","madnasa-rock-tombs"]),
    group(16,"Минд · центр","Myndos · centre",["myndos","myndos-east","myndos-spring"]),
    group(15,"Западная гавань","West harbour",["myndos-west","myndos-church","myndos-wreck-i","myndos-wreck-ii"]),
    group(19,"Кораблекрушения","Shipwrecks",["myndos-wreck-i","myndos-wreck-ii"]),
    group(16,"Миндские ворота","Myndos Gate",["hal-myndos","hal-west"]),
    group(15,"Мавзолей и театр","Mausoleum and theatre",["hal-mausoleum","hal-theatre"]),
    group(16,"Акрополь Педасы","Pedasa acropolis",["pedasa-acropolis","pedasa-t1"])
  ];
  function partition(sites,zoom,selected) {
    const left=new Map(sites.map(s=>[s.id,s]));
    const groups=[];
    for(const rule of rules) {
      if(zoom>=rule.split || rule.ids.includes(selected)) continue;
      const members=rule.ids.map(id=>left.get(id)).filter(Boolean);
      if(members.length<2) continue;
      // With the group landmark filtered out, only use a collective name at
      // town level. Never label the wrecks as a harbour or a tomb as a gate.
      if(members[0].id!==rule.ids[0] && rule.split>14) continue;
      // A filter can leave only one subcomplex, e.g. just the two wrecks.
      // Skip levels which would show exactly the same members again.
      const split=rules.reduce((z,next)=>next.split>z && members.every(s=>next.ids.includes(s.id))
        && members.some(s=>s.id===next.ids[0]) ? next.split : z,rule.split);
      groups.push({rule,sites:members,split});
      for(const site of members) left.delete(site.id);
    }
    return {groups,singles:[...left.values()]};
  }
  return {rules,partition};
})();
