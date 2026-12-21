import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/catalog";

export const dynamic = "force-dynamic";

// Lightweight ping for Vercel Cron so the Supabase Free-plan project does not
// pause after 7 days of inactivity.
export async function GET() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return Response.json({ ok: false, error: "Supabase env vars missing" }, { status: 500 });
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/settings?select=id&limit=1`, {
      headers: { apikey: SUPABASE_KEY },
      cache: "no-store",
    });

    if (!res.ok) {
      return Response.json({ ok: false, status: res.status }, { status: 502 });
    }

    return Response.json({ ok: true, timestamp: new Date().toISOString() });
  } catch {
    return Response.json({ ok: false, error: "Supabase unreachable" }, { status: 502 });
  }
}
