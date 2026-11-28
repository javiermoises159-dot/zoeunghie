// Zoe: lista de clientas (POST {pin, q})
import { json, card, body, isAdmin } from "../../_lib.js";

export async function onRequestPost({ request, env }) {
  const b = await body(request);
  if (!(await isAdmin(env, b.pin))) return json({ error: "pin" }, 401);
  const q = "%" + String(b.q || "").trim().toLowerCase() + "%";
  const rows = await env.DB.prepare("SELECT * FROM clients WHERE lower(name) LIKE ? OR phone LIKE ? ORDER BY updated_at DESC LIMIT 200").bind(q, q).all();
  return json({ clients: rows.results.map(card) });
}
