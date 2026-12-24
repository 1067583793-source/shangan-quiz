const WORKER_BASE = "https://shangan-quiz-api.shangan-quiz-1067583793.workers.dev";
const FUNCTION_PREFIX = "/functions/v1/quiz-api";

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": request.headers.get("Origin") || "*",
        "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Admin-Token",
        "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS"
      }
    });
  }

  const incomingUrl = new URL(request.url);
  const path = incomingUrl.pathname.startsWith(FUNCTION_PREFIX)
    ? incomingUrl.pathname.slice(FUNCTION_PREFIX.length) || "/"
    : incomingUrl.pathname === "/quiz-api"
      ? "/"
      : incomingUrl.pathname.startsWith("/quiz-api/")
        ? incomingUrl.pathname.slice("/quiz-api".length)
        : incomingUrl.pathname || "/";
  const targetUrl = `${WORKER_BASE}${path}${incomingUrl.search}`;
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  headers.set("Origin", "https://1067583793-source.github.io");

  const upstream = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body
  });

  const responseHeaders = new Headers(upstream.headers);
  const browserOrigin = request.headers.get("Origin");
  if (
    browserOrigin === "https://1067583793-source.github.io" ||
    browserOrigin === "http://127.0.0.1:4173" ||
    browserOrigin === "http://localhost:4173"
  ) {
    responseHeaders.set("Access-Control-Allow-Origin", browserOrigin);
    responseHeaders.set("Vary", "Origin");
  }
  responseHeaders.delete("set-cookie");
  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders
  });
});
