import { revalidatePath, revalidateTag } from "next/cache";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/catalog";

// Called by the admin page after every save, so new rates, products and
// formulas show on the site at once instead of after the one-minute refresh.
// Only a logged-in admin may trigger it: the caller's Supabase login token is
// checked with Supabase, then the admins table (which only shows a user
// their own row) must hold that user.

export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!token || !SUPABASE_URL || !SUPABASE_KEY) return Response.json({ ok: false }, { status: 401 });

  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` };
  try {
    const user = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers, cache: "no-store" });
    if (!user.ok) return Response.json({ ok: false }, { status: 401 });
    const { id } = (await user.json()) as { id?: string };
    if (!id) return Response.json({ ok: false }, { status: 401 });

    const admin = await fetch(`${SUPABASE_URL}/rest/v1/admins?select=user_id&user_id=eq.${encodeURIComponent(id)}`, {
      headers,
      cache: "no-store",
    });
    const rows = admin.ok ? ((await admin.json()) as unknown[]) : [];
    if (!rows.length) return Response.json({ ok: false }, { status: 403 });
  } catch {
    return Response.json({ ok: false }, { status: 502 });
  }

  revalidateTag("catalog");
  revalidatePath("/[lang]", "layout");
  return Response.json({ ok: true });
}
