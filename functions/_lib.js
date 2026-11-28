// Ayudas comunes para la tarjeta de fidelidad (Cloudflare Pages Functions + D1)
export const GOAL = 3;
export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
export const normPhone = (p) => {
  let d = String(p || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length >= 9 && d.length <= 10 && d.startsWith("3")) d = "39" + d; // móvil italiano sin prefijo
  return d.length >= 8 && d.length <= 15 ? d : "";
};
export const cleanName = (n) => String(n || "").replace(/\s+/g, " ").trim().slice(0, 60);
export const card = (r) => r && { name: r.name, phone: r.phone, stamps: r.stamps, goal: GOAL, ready: r.stamps >= GOAL, rewards: r.rewards, created_at: r.created_at };
export const visits = async (env, phone) => (await env.DB.prepare("SELECT kind, at FROM visits WHERE phone = ? AND kind IN ('add','redeem') ORDER BY id DESC LIMIT 12").bind(phone).all()).results;
export async function body(request) { try { return await request.json(); } catch (e) { return {}; } }
async function sha256(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
export async function isAdmin(env, pin) {
  if (!pin) return false;
  const rows = await env.DB.prepare("SELECT k, v FROM settings WHERE k IN ('pin_salt','pin_hash')").all();
  const m = Object.fromEntries(rows.results.map((r) => [r.k, r.v]));
  return !!m.pin_hash && (await sha256((m.pin_salt || "") + String(pin))) === m.pin_hash;
}
