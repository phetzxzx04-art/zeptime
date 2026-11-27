import { getStore } from "@netlify/blobs";

const TM = /^\d{2}:\d{2}$/;
const H = { "cache-control": "no-store" };

export default async (req) => {
  const store = getStore("boxtime");

  if (req.method === "GET") {
    const s = (await store.get("state", { type: "json" })) || {};
    return Response.json(s, { headers: H });
  }

  if (req.method === "POST") {
    let b;
    try { b = await req.json(); } catch { return new Response("bad json", { status: 400 }); }
    if (!TM.test(b?.st) || !TM.test(b?.en)) return new Response("bad time", { status: 400 });
    const s = { st: b.st, en: b.en, ts: Date.now() };
    await store.setJSON("state", s);
    return Response.json(s, { headers: H });
  }

  return new Response("method not allowed", { status: 405 });
};

export const config = { path: "/api/state" };
