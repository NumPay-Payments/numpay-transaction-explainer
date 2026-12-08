import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
export function createApp(routes) {
  const root = fileURLToPath(new URL("./public/", import.meta.url));
  return http.createServer(async (req, res) => {
    const headers = {
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'",
    };
    const send = (code, data) => {
      res.writeHead(code, { ...headers, "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    try {
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/health")
        return send(200, { status: "ok", demo: true });
      const handler = routes[req.method + " " + url.pathname];
      if (handler) {
        if (
          req.headers.origin &&
          new URL(req.headers.origin).host !== req.headers.host
        )
          return send(403, { error: "Cross-origin requests are not allowed" });
        let raw = "";
        for await (const chunk of req) {
          raw += chunk;
          if (Buffer.byteLength(raw) > 20000)
            return send(413, { error: "Input too large" });
        }
        let body;
        try {
          body = JSON.parse(raw || "{}");
        } catch {
          return send(400, { error: "Invalid JSON" });
        }
        const out = await handler(body);
        return send(out.httpStatus || 200, out.payload ?? out);
      }
      if (req.method !== "GET")
        return send(405, { error: "Method not allowed" });
      const files = {
        "/": "index.html",
        "/app.js": "app.js",
        "/style.css": "style.css",
      };
      if (!files[url.pathname]) return send(404, { error: "Not found" });
      const file = files[url.pathname],
        data = await readFile(path.join(root, file));
      res.writeHead(200, {
        ...headers,
        "Content-Type": file.endsWith(".html")
          ? "text/html"
          : file.endsWith(".css")
            ? "text/css"
            : "text/javascript",
      });
      res.end(data);
    } catch (error) {
      send(error.status || 400, {
        error:
          error.publicMessage ||
          "Request could not be completed. Check the input and server configuration.",
      });
    }
  });
}
export function start(routes) {
  const server = createApp(routes);
  server.listen(
    Number(process.env.PORT || 3000),
    process.env.HOST || "127.0.0.1",
    () =>
      console.log(
        "Numpay demo: http://localhost:" + Number(process.env.PORT || 3000),
      ),
  );
  return server;
}
