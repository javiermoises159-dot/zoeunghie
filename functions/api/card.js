// Clienta: ver su tarjeta (GET ?phone=) o registrarse (POST {name, phone}). Registro libre.
import { json, normPhone, cleanName, card, body, visits } from "../_lib.js";

export async function onRequestGet({ request, env }) {
  const phone = normPhone(new URL(request.url).searchParams.get("phone"));
  if (!phone) return json({ error: "phone" }, 400);
  const r = await env.DB.prepare("SELECT * FROM clients WHERE phone = ?").bind(phone).first();
  return r ? json({ card: card(r), visits: await visits(env, phone) }) : json({ card: null }, 404);
}

export async function onRequestPost({ request, env }) {
  const b = await body(request);
  const phone = normPhone(b.phone), name = cleanName(b.name);
  if (!phone) return json({ error: "phone" }, 400);
  if (name.length < 2) return json({ error: "name" }, 400);
  await env.DB.prepare("INSERT INTO clients (phone, name) VALUES (?, ?) ON CONFLICT(phone) DO NOTHING").bind(phone, name).run();
  const r = await env.DB.prepare("SELECT * FROM clients WHERE phone = ?").bind(phone).first();
  return json({ card: card(r), visits: await visits(env, phone) });
}
