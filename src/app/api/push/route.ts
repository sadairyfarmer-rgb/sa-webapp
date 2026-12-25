import webpush from "web-push";
import { SITE_URL } from "@/lib/seo";

// Sends a notification from the admin page to every phone that allowed them.
// Only a logged-in admin may call it: the caller's Supabase login token is
// checked, and the subscriber list is read with that same token, so the
// database's own admin rule (supabase/app-push.sql) guards it as well.
// Needs NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in Vercel.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const VAPID_PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY ?? "";

type Sub = { endpoint: string; p256dh: string; auth: string; lang: string };

export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token || !SUPABASE_URL || !SUPABASE_KEY) return Response.json({ ok: false, error: "login" }, { status: 401 });
  if (!VAPID_PUBLIC || !VAPID_PRIVATE) return Response.json({ ok: false, error: "keys" }, { status: 500 });

  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` };
  const user = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers, cache: "no-store" }).catch(() => null);
  if (!user?.ok) return Response.json({ ok: false, error: "login" }, { status: 401 });
  const { id } = (await user.json()) as { id?: string };
  const admin = id
    ? await fetch(`${SUPABASE_URL}/rest/v1/admins?select=user_id&user_id=eq.${encodeURIComponent(id)}`, { headers, cache: "no-store" }).catch(() => null)
    : null;
  if (!admin?.ok || !((await admin.json()) as unknown[]).length) return Response.json({ ok: false, error: "admin" }, { status: 403 });

  const body = (await req.json().catch(() => ({}))) as { title?: string; body?: string; url?: string; lang?: string };
  const title = (body.title ?? "").trim().slice(0, 80);
  const text = (body.body ?? "").trim().slice(0, 240);
  if (!title || !text) return Response.json({ ok: false, error: "empty" }, { status: 400 });
  // Links stay on our own site; a bare path like /ur/rates is fine.
  let url = (body.url ?? "").trim() || "/ur";
  if (!url.startsWith("/")) {
    try {
      const u = new URL(url);
      url = u.origin === new URL(SITE_URL).origin ? u.pathname + u.search : "/ur";
    } catch {
      url = "/ur";
    }
  }
  const only = body.lang === "ur" || body.lang === "en" ? body.lang : "";

  const list = await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?select=endpoint,p256dh,auth,lang${only ? `&lang=eq.${only}` : ""}`, {
    headers,
    cache: "no-store",
  }).catch(() => null);
  if (!list?.ok) return Response.json({ ok: false, error: "list" }, { status: 502 });
  const subs = (await list.json()) as Sub[];

  webpush.setVapidDetails(SITE_URL, VAPID_PUBLIC, VAPID_PRIVATE);
  const payload = JSON.stringify({ title, body: text, url });
  let sent = 0;
  const gone: string[] = [];
  // Small batches so a big list does not open hundreds of connections at once.
  for (let i = 0; i < subs.length; i += 50) {
    const batch = subs.slice(i, i + 50);
    const results = await Promise.allSettled(
      batch.map((s) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600 })),
    );
    results.forEach((r, j) => {
      if (r.status === "fulfilled") sent++;
      else {
        const code = (r.reason as { statusCode?: number })?.statusCode;
        if (code === 404 || code === 410) gone.push(batch[j].endpoint);
      }
    });
  }
  // Phones that removed the app or turned notifications off: drop them.
  for (const endpoint of gone) {
    await fetch(`${SUPABASE_URL}/rest/v1/push_subscriptions?endpoint=eq.${encodeURIComponent(endpoint)}`, { method: "DELETE", headers }).catch(() => null);
  }
  return Response.json({ ok: true, total: subs.length, sent, failed: subs.length - sent, removed: gone.length });
}
