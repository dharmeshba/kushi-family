// Runs Meena on this machine only, with a small test page. Run: node agent/server.mjs  (needs SARVAM_API_KEY)
import { createServer } from "node:http"
import { readFileSync } from "node:fs"
import { BadRequest, MAX_BODY, bad, turn } from "./meena.mjs"

const PORT = Number(process.env.PORT) || 8790
if (!process.env.SARVAM_API_KEY) { console.error("SARVAM_API_KEY is not set"); process.exit(1) }

const page = readFileSync(new URL("./page.html", import.meta.url))
const LOCAL = /^(localhost|127\.0\.0\.1)(:\d+)?$/

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const c of req) {
    size += c.length
    if (size > MAX_BODY) throw Object.assign(new BadRequest("body is too large"), { status: 413 })
    chunks.push(c)
  }
  try { return JSON.parse(Buffer.concat(chunks)) } catch { bad("body must be JSON") }
}

createServer(async (req, res) => {
  const send = (status, body, type = "application/json") => {
    res.writeHead(status, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff" })
    res.end(type === "application/json" ? JSON.stringify(body) : body)
  }
  // Only pages on this machine may spend the key.
  const origin = req.headers.origin
  if (!LOCAL.test(req.headers.host ?? "") || (origin && !LOCAL.test(origin.replace(/^https?:\/\//, "")))) return send(403, { error: "local use only" })
  if (origin) { res.setHeader("access-control-allow-origin", origin); res.setHeader("vary", "origin") }
  if (req.method === "OPTIONS") { res.writeHead(204, { "access-control-allow-headers": "content-type" }); return res.end() }
  try {
    if (req.method === "GET" && req.url === "/") return send(200, page, "text/html; charset=utf-8")
    if (req.url !== "/turn") return send(404, { error: "not found" })
    if (req.method !== "POST") return send(405, { error: "use POST" })
    if (!req.headers["content-type"]?.startsWith("application/json")) return send(415, { error: "send application/json" })
    send(200, await turn(await readBody(req)))
  } catch (e) {
    if (e instanceof BadRequest) { if (e.status) res.setHeader("connection", "close"); return send(e.status ?? 400, { error: e.message }) }
    console.error("turn failed:", e.name)
    send(500, { error: "something went wrong" })
  }
}).listen(PORT, "127.0.0.1", () => console.log(`Meena is at http://127.0.0.1:${PORT}`))
