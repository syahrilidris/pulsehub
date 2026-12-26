// Local server: npm run dev, then open http://localhost:3200
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { handle } from "../lib/app.mjs";

const port = Number(process.env.PORT ?? 3200);
createServer(async (req, res) => {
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
