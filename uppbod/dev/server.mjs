// Lítill staðgengill fyrir Supabase (PostgREST) í þróun: tekur við POST /rest/v1/rpc/<fall>
// og kallar á sama fall í Postgres á localhost, sem hlutverkið "anon" eins og í raunkerfinu.
//   DATABASE_URL=postgres://dev:dev@127.0.0.1/uppbod_dev node dev/server.mjs
import http from "node:http";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? "postgres://dev:dev@127.0.0.1/uppbod_dev",
});
const PORT = Number(process.env.PORT ?? 8787);
const RPC = new RegExp("^/rest/v1/rpc/(uppbod_[a-z_]+)$");
const ARG = new RegExp("^p_[a-z_]+$");

function send(res, code, body) {
  res.writeHead(code, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
  });
  res.end(JSON.stringify(body));
}

async function handle(req, res) {
  if (req.method === "OPTIONS") return send(res, 200, {});
  const m = RPC.exec(req.url ?? "");
  if (req.method !== "POST" || !m) return send(res, 404, { message: "not found" });

  let raw = "";
  for await (const chunk of req) raw += chunk;
  let args;
  try {
    args = raw ? JSON.parse(raw) : {};
  } catch {
    return send(res, 400, { message: "bad json" });
  }
  const keys = Object.keys(args);
  if (keys.some((k) => !ARG.test(k))) return send(res, 400, { message: "bad argument" });

  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query("set local role anon");
    const named = keys.map((k, i) => k + " => $" + (i + 1)).join(", ");
    const { rows } = await client.query("select public." + m[1] + "(" + named + ") as r", keys.map((k) => args[k]));
    await client.query("commit");
    send(res, 200, rows[0].r);
  } catch (e) {
    await client.query("rollback").catch(() => {});
    send(res, 400, { code: e.code, message: e.message, details: e.detail ?? null });
  } finally {
    client.release();
  }
}

http.createServer(handle).listen(PORT, "127.0.0.1", () => console.log("rpc á http://127.0.0.1:" + PORT));
