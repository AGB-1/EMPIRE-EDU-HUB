import { getStore } from "@netlify/blobs";

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const line = (v, max) => String(v || "").replace(/\s+/g, " ").trim().slice(0, max);
const text = (v, max) => String(v || "").replace(/\r/g, "").trim().slice(0, max);

export default async (req, context) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  let b;
  try { b = await req.json(); } catch { return json({ error: "Bad request" }, 400); }

  if (b.website) return json({ ok: true });

  const type = b.type === "review" ? "review" : b.type === "question" ? "question" : "";
  if (!type) return json({ error: "Bad request" }, 400);

  const item = { type, name: line(b.name, 60), createdAt: new Date().toISOString() };

  if (type === "question") {
    item.question = text(b.question, 500);
    if (item.question.length < 5) return json({ error: "Write your question." }, 400);
  } else {
    item.rating = parseInt(b.rating, 10);
    item.institution = line(b.institution, 80);
    item.review = text(b.review, 800);
    if (!(item.rating >= 1 && item.rating <= 5)) return json({ error: "Choose a star rating." }, 400);
    if (!item.name) return json({ error: "Enter your name." }, 400);
    if (item.review.length < 5) return json({ error: "Write your review." }, 400);
  }

  const meta = getStore({ name: "meta", consistency: "strong" });
  const ip = String((context && context.ip) || "unknown");
  const rlKey = "rl-" + ip.replace(/[^a-zA-Z0-9]/g, "_");
  const last = await meta.get(rlKey, { type: "json" });
  if (last && Date.now() - last.t < 20000) {
    return json({ error: "Wait a moment before sending again." }, 429);
  }

  const pending = getStore({ name: "pending", consistency: "strong" });
  const { blobs } = await pending.list();
  if (blobs.length >= 300) return json({ error: "Too many messages waiting. Try again later." }, 503);

  item.id = type[0] + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  await pending.setJSON(item.id, item);
  await meta.setJSON(rlKey, { t: Date.now() });
  return json({ ok: true });
};

export const config = { path: "/api/submit" };
