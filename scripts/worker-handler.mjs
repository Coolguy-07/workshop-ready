// The build prepends the public asset table to this module.
export default {
  fetch(request) {
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Content-Type-Options": "nosniff",
    };
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, HEAD, OPTIONS" } });
    }
    let route = new URL(request.url).pathname;
    if (route.endsWith("/")) route += "index.html";
    if (!Object.hasOwn(files, route)) return new Response(null, { status: 404, headers });
    const [type, body] = files[route];
    headers["Content-Type"] = type + "; charset=utf-8";
    return new Response(request.method === "HEAD" ? null : body, { headers });
  },
};
