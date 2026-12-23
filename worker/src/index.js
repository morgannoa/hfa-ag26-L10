// Cloudflare Worker: a small public JSON API for the personal site.
// It holds no secrets and stores nothing.

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  // The site (pages.dev) and this server (workers.dev) are different origins,
  // so without this header the browser would hide the answer from the page.
  // "*" is fine here: the data is public and no cookies are involved.
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

const json = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body, null, 2), { status, headers: { ...HEADERS, ...extra } });

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: HEADERS });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ ok: false, error: "Method not allowed" }, 405, { Allow: "GET, HEAD, OPTIONS" });
    }
    if (new URL(request.url).pathname !== "/") {
      return json({ ok: false, error: "Not found" }, 404);
    }
    return json({
      ok: true,
      message: "שלום מהשרת של נועה!",
      time: new Date().toISOString(),
      // Code of the Cloudflare data centre that ran this request (e.g. TLV).
      datacenter: request.cf?.colo ?? "local",
      server: "Cloudflare Worker",
    });
  },
};
