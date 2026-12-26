"use strict";

(() => {
  const query = new URLSearchParams(location.search);
  const langs = ["ru","en","he","tr"];
  const locale = langs.includes(query.get("lang")) ? query.get("lang") : "ru";
  const lang = locale === "ru" ? "ru" : "en";
  const t = key => CheckLabels[key][langs.indexOf(locale)];
  const el = id => document.getElementById(id);
  const progress = document.querySelector("progress");
  const region = el("region"), play = el("play"), next = el("next"), stop = el("stop");
  const list = el("list"), stage = el("stage"), report = el("report");
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === "he" ? "rtl" : "ltr";
  document.title = t("title") + " · Strata";
  for (const node of document.querySelectorAll("[data-label]")) node.textContent = t(node.dataset.label);
  region.setAttribute("aria-label",t("route"));
  progress.setAttribute("aria-label",t("route"));
  const allowed = ["all",...Journeys.regions];
  const auto = allowed.includes(query.get("run"));
  region.value = auto ? query.get("run") : Journeys.regions[0];
  let active, timer;
  const routes = () => region.value === "all" ? Journeys.regions : [region.value];

  function open(url,signal) {
    return new Promise((resolve,reject) => {
      const frame = document.createElement("iframe");
      frame.title = t("screen");
      function finish(error) {
        frame.onload = frame.onerror = null;
        signal.removeEventListener("abort",cancel);
        clearTimeout(deadline);
        if (error) reject(error);
        else resolve(frame.contentDocument);
      }
      const cancel = () => finish(Error("stop"));
      const deadline = setTimeout(() => finish(Error("30 s · " + url.pathname)),30000);
      signal.addEventListener("abort",cancel,{once:true});
      frame.onerror = () => finish(Error(url.pathname));
      frame.onload = () => {
        const doc = frame.contentDocument;
        if (!doc) return finish(Error(url.pathname));
        if (doc.URL !== "about:blank") finish();
      };
      frame.src = url.href;
      stage.querySelector("iframe")?.remove();
      stage.append(frame);
    });
  }

  function timeline(version,signal) {
    const steps = routes().flatMap(id => Journeys.plan({region:id,lang,version,origin:location.origin,open,signal}));
    list.replaceChildren();
    for (const [index,step] of steps.entries()) {
      const row = document.createElement("li"), number = document.createElement("b");
      const desc = document.createElement("div"), detail = document.createElement("small");
      number.textContent = index+1;
      desc.textContent = t(step.id);
      detail.textContent = t(step.region);
      desc.append(detail);
      row.append(number,desc);
      list.append(row);
    }
    progress.value = 0;
    progress.max = steps.length;
    el("count").textContent = "0 / " + steps.length;
    return steps;
  }
  function state(key) {
    document.body.dataset.state = key;
    el("state").textContent = t(key);
    play.textContent = t(({running:"pause",paused:"resume",ready:"start"})[key] || "again");
    region.disabled = !!active;
    stop.disabled = !active;
    next.disabled = key !== "paused" || active.busy || !active.steps;
  }
  // Navigation remembers a language even on first load. Preserve the value
  // before every step, including a cancelled navigation or a pagehide.
  function restore(run) {
    if (run.saved === undefined) return;
    try {
      if (run.saved === null) localStorage.removeItem("vr_lang");
      else localStorage.setItem("vr_lang",run.saved);
    } catch {}
    delete run.saved;
  }
  function end(run, status, error) {
    if (run !== active) return;
    clearTimeout(timer);
    active = null;
    run.controller.abort();
    if (status === "stopped" || (status === "failed" && error?.startsWith("30 s")))
      stage.querySelector("iframe")?.remove();
    restore(run);
    state(status);
    el("action").textContent = error || "";
    const data = {...run.data,status,error,finished:new Date().toISOString()};
    report.href = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data,null,2));
    report.download = "strata-" + region.value + "-" + (data.version || "check") + ".json";
    report.hidden = false;
  }
  function schedule(run,ms) {
    clearTimeout(timer);
    if (run === active && !run.paused && !run.busy && run.steps)
      timer = setTimeout(() => advance(run),ms);
  }
  async function advance(run) {
    if (run !== active || run.busy || !run.steps) return;
    const i = run.data.steps.length;
    const step = run.steps[i], row = list.children[i];
    run.busy = true;
    next.disabled = true;
    row.dataset.result = "active";
    row.setAttribute("aria-current","step");
    list.scrollTop = row.offsetTop - list.clientHeight / 2;
    el("action").textContent = t(step.region) + " · " + t(step.id);
    const entry = {region:step.region,id:step.id,label:t(step.id)};
    const start = performance.now();
    try {run.saved = localStorage.getItem("vr_lang");} catch {}
    try {
      const detail = await step.run();
      if (run !== active) return;
      const url = stage.querySelector("iframe").contentDocument.location;
      run.data.steps.push({...entry,passed:true,detail,path:url.pathname+url.search+url.hash,
        ms:Math.round(performance.now()-start)});
      row.dataset.result = "passed";
      row.removeAttribute("aria-current");
      row.querySelector("b").textContent = "✓";
      row.querySelector("small").textContent = t(step.region) + " · " + detail;
      progress.value = i+1;
      el("count").textContent = i+1 + " / " + run.steps.length;
      if (i+1 === run.steps.length) return end(run,"passed");
    } catch (e) {
      if (run !== active) return;
      row.dataset.result = "failed";
      row.querySelector("b").textContent = "×";
      row.querySelector("small").textContent = e.message;
      run.data.steps.push({...entry,passed:false,error:e.message});
      end(run,"failed",t(step.id) + " · " + e.message);
    } finally {
      restore(run);
      run.busy = false;
      if (active === run) {
        next.disabled = !run.paused;
        schedule(run,1650);
      }
    }
  }
  async function start() {
    const run = active = {controller:new AbortController(),paused:false,busy:false,
      data:{started:new Date().toISOString(),scope:region.value,lang,steps:[]}};
    state("running");
    el("action").textContent = "release.json";
    el("version").textContent = "";
    report.hidden = true;
    stage.querySelector("iframe")?.remove();
    timeline();
    const {signal} = run.controller;
    const timeout = setTimeout(() => run.controller.abort(),12000);
    try {
      const response = await fetch("/release.json?m="+Math.floor(Date.now()/60000),
        {signal,cache:"no-store",credentials:"omit"});
      if (!response.ok) throw Error("release.json · HTTP " + response.status);
      const {version} = await response.json();
      if (!Number.isSafeInteger(version) || version<1) throw Error("release.json");
      if (run !== active) return;
      run.data.version = version;
      el("version").textContent = "v" + version + " · " + lang.toUpperCase();
      run.steps = timeline(version,signal);
      run.data.total = run.steps.length;
      el("action").textContent = "";
      next.disabled = !run.paused;
      schedule(run,0);
    } catch (e) {
      end(run,"failed",e.message);
    } finally {clearTimeout(timeout);}
  }
  play.onclick = () => {
    if (!active) return start();
    active.paused = !active.paused;
    state(active.paused ? "paused" : "running");
    schedule(active,0);
  };
  next.onclick = () => advance(active);
  stop.onclick = () => end(active,"stopped");
  window.addEventListener("pagehide",() => {if (active) end(active,"stopped");});
  region.onchange = () => {
    report.hidden = true;
    stage.querySelector("iframe")?.remove();
    el("action").textContent = el("version").textContent = "";
    timeline();
    state("ready");
  };
  if (auto) start();
  else region.onchange();
})();
