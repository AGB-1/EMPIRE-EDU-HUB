import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const json = (o, s = 200) =>
  new Response(JSON.stringify(o), {
    status: s,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });

function passwordOk(req) {
  const real = Buffer.from(process.env.ADMIN_PASSWORD || "");
  const given = Buffer.from(req.headers.get("x-admin-password") || "");
  return real.length > 0 && real.length === given.length && timingSafeEqual(real, given);
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!process.env.ADMIN_PASSWORD) {
    return json({ error: "The admin password is not set in Netlify yet." }, 500);
  }
  if (!passwordOk(req)) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "Wrong password." }, 401);
  }

  let b;
  try { b = await req.json(); } catch { return json({ error: "Bad request" }, 400); }

  const pending = getStore({ name: "pending", consistency: "strong" });
  const pub = getStore({ name: "published", consistency: "strong" });

  const readPub = async (k) => (await pub.get(k, { type: "json" })) || [];

  if (b.action === "list") {
    const { blobs } = await pending.list();
    const items = [];
    for (const x of blobs) {
      const it = await pending.get(x.key, { type: "json" });
      if (it) items.push(it);
    }
    items.sort((a, c) => (a.createdAt < c.createdAt ? 1 : -1));
    return json({
      questions: items.filter((i) => i.type === "question"),
      reviews: items.filter((i) => i.type === "review"),
      published: { questions: await readPub("questions"), reviews: await readPub("reviews") }
    });
  }

  const id = String(b.id || "");

  if (b.action === "answer") {
    const answer = String(b.answer || "").replace(/\r/g, "").trim().slice(0, 2000);
    if (!answer) return json({ error: "Type an answer first." }, 400);
    const it = await pending.get(id, { type: "json" });
    if (!it || it.type !== "question") return json({ error: "Question not found." }, 404);
    const list = await readPub("questions");
    list.unshift({ id: it.id, name: it.name, question: it.question, answer, createdAt: it.createdAt });
    await pub.setJSON("questions", list);
    await pending.delete(id);
    return json({ ok: true });
  }

  if (b.action === "approve") {
    const it = await pending.get(id, { type: "json" });
    if (!it || it.type !== "review") return json({ error: "Review not found." }, 404);
    const list = await readPub("reviews");
    list.unshift({
      id: it.id, name: it.name, institution: it.institution,
      rating: it.rating, review: it.review, createdAt: it.createdAt
    });
    await pub.setJSON("reviews", list);
    await pending.delete(id);
    return json({ ok: true });
  }

  if (b.action === "delete") {
    await pending.delete(id);
    return json({ ok: true });
  }

  if (b.action === "remove") {
    const key = b.kind === "review" ? "reviews" : "questions";
    const list = (await readPub(key)).filter((x) => x.id !== id);
    await pub.setJSON(key, list);
    return json({ ok: true });
  }

  return json({ error: "Unknown action." }, 400);
};

export const config = { path: "/api/admin" };
