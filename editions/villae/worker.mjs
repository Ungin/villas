// SITE is injected by the edition builder. Unknown paths never reach an origin.
const paths = new Set(SITE.paths);
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname, path = url.pathname;
    const missing = () => new Response(request.method === "HEAD" ? null : "404", {
      status:404, headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}
    });
    if (host !== SITE.host && host !== "www."+SITE.host) return missing();
    if (!["GET","HEAD"].includes(request.method))
      return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
    const latest = ["/latest","/latest/","/latest/index.html"].includes(path);
    const checks = ["/checks","/checks/"].includes(path);
    const key = checks ? "/checks/index.html" : latest || path === "/" ? "/index.html" : path;
    if (!paths.has(key)) return missing();
    if (latest || path === "/checks" || host !== SITE.host || url.protocol !== "https:") {
      const dest = new URL("https://"+SITE.host);
      dest.pathname = latest ? "/" : checks ? "/checks/" : path;
      dest.search = url.search;
      if (latest) dest.searchParams.set("vr",SITE.version);
      return Response.redirect(dest.href,latest ? 302 : 308);
    }
    const response = await env.ASSETS.fetch(new Request(url.origin+key,request));
    const headers = new Headers(response.headers);
    headers.set("X-Content-Type-Options","nosniff");
    headers.set("X-Villae-Release",SITE.version);
    const pinned = url.searchParams.get("v") === String(SITE.version) && /\.(js|css)$/.test(key);
    headers.set("Cache-Control",key === "/release.json" ? "no-store" :
      pinned ? "public, max-age=31536000, immutable" : "no-cache");
    return new Response(response.body,{status:response.status,headers});
  }
};
