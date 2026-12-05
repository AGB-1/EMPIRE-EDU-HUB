import { getStore } from "@netlify/blobs";

export default async () => {
  const store = getStore({ name: "published", consistency: "strong" });
  const questions = (await store.get("questions", { type: "json" })) || [];
  const reviews = (await store.get("reviews", { type: "json" })) || [];
  return new Response(JSON.stringify({ questions, reviews }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }
  });
};

export const config = { path: "/api/public" };
