// Local server: npm run dev, then open http://localhost:3200
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { handle } from "../lib/app.mjs";

const TYPES = { png: "image/png", txt: "text/plain", webmanifest: "application/manifest+json", woff2: "font/woff2" };

const port = Number(process.env.PORT ?? 3200);
createServer(async (req, res) => {
  // Vercel serves public/ before the function; do the same here.
  const file = /^\/(?:fonts\/)?[a-z0-9-]+\.(png|txt|webmanifest|woff2)$/.exec(req.url);
  const body = file && (await readFile(new URL(`../public${req.url}`, import.meta.url)).catch(() => null));
  if (body) return res.writeHead(200, { "content-type": TYPES[file[1]] }).end(body);

  const post = req.method === "POST";
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method,
    headers: req.headers,
    ...(post && { body: Readable.toWeb(req), duplex: "half" }),
  });
  const response = await handle(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, () => console.log(`http://localhost:${port}`));
