// Zoe: +1 sello, -1 (corregir) o canjear el premio (POST {pin, phone, action: "add"|"undo"|"redeem"})
import { json, normPhone, card, body, isAdmin, GOAL } from "../../_lib.js";

export async function onRequestPost({ request, env }) {
  const b = await body(request);
  if (!(await isAdmin(env, b.pin))) return json({ error: "pin" }, 401);
  const phone = normPhone(b.phone);
  const r = phone && (await env.DB.prepare("SELECT * FROM clients WHERE phone = ?").bind(phone).first());
  if (!r) return json({ error: "notfound" }, 404);
  let stamps = r.stamps, rewards = r.rewards;
  if (b.action === "add") stamps = Math.min(GOAL, stamps + 1);
  else if (b.action === "undo") stamps = Math.max(0, stamps - 1);
  else if (b.action === "redeem") { if (stamps < GOAL) return json({ error: "notready" }, 400); stamps = 0; rewards += 1; }
  else return json({ error: "action" }, 400);
  await env.DB.batch([
    env.DB.prepare("UPDATE clients SET stamps = ?, rewards = ?, updated_at = datetime('now') WHERE phone = ?").bind(stamps, rewards, phone),
    b.action === "undo"
      ? env.DB.prepare("DELETE FROM visits WHERE id = (SELECT max(id) FROM visits WHERE phone = ? AND kind = 'add')").bind(phone)
      : env.DB.prepare("INSERT INTO visits (phone, kind) VALUES (?, ?)").bind(phone, b.action),
  ]);
  return json({ card: card({ ...r, stamps, rewards }) });
}
