"use client";

import { useCallback, useEffect, useId, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Lang } from "@/lib/site";

// Admin → App: how many phones use the installed app, how many allowed
// notifications, and a form to send them a notification (api/push).
// Database: supabase/app-push.sql.

const TEXT = {
  ur: {
    users: "ایپ استعمال کرنے والے فون",
    users7: "پچھلے 7 دن میں کھولی",
    subs: "اطلاع پانے والے فون",
    usersNote: "ہر وہ فون جس نے انسٹال ایپ کھولی، ایک بار گنا جاتا ہے۔ کوئی نام یا نمبر محفوظ نہیں۔",
    noTable: "ابھی گنتی نہیں مل رہی۔ Supabase میں supabase/app-push.sql چلائیں۔",
    refresh: "دوبارہ گنیں",
    send: "اطلاع بھیجیں",
    title: "عنوان",
    body: "پیغام",
    link: "کھلنے والا صفحہ (اختیاری)",
    linkHint: "مثلاً /ur/rates — خالی ہو تو ہوم پیج",
    who: "کسے",
    all: "سب",
    urOnly: "صرف اردو والے",
    enOnly: "صرف انگریزی والے",
    sending: "بھیج رہے ہیں…",
    confirm: "یہ اطلاع سب اطلاع پانے والے فونز کو جائے گی۔ بھیجیں؟",
    done: (sent: number, total: number, removed: number) =>
      `${total} میں سے ${sent} فونز کو بھیج دی گئی${removed ? `؛ ${removed} پرانے فون فہرست سے ہٹا دیے` : ""}۔`,
    errKeys: "Vercel میں VAPID کیز موجود نہیں۔ NEXT_PUBLIC_VAPID_PUBLIC_KEY اور VAPID_PRIVATE_KEY شامل کریں اور دوبارہ ڈیپلائے کریں۔",
    errEmpty: "عنوان اور پیغام دونوں لکھیں۔",
    errOther: "اطلاع نہیں بھیجی جا سکی۔ دوبارہ کوشش کریں۔",
    ios: "آئی فون پر اطلاع صرف تب آتی ہے جب ایپ ہوم اسکرین پر لگی ہو (iOS 16.4 یا نیا)۔",
  },
  en: {
    users: "Phones using the app",
    users7: "Opened in the last 7 days",
    subs: "Phones getting notifications",
    usersNote: "Each phone that opened the installed app is counted once. No names or numbers are stored.",
    noTable: "Counts are not available yet. Run supabase/app-push.sql in Supabase.",
    refresh: "Count again",
    send: "Send notification",
    title: "Title",
    body: "Message",
    link: "Page to open (optional)",
    linkHint: "e.g. /en/rates — empty means the home page",
    who: "Send to",
    all: "Everyone",
    urOnly: "Urdu users only",
    enOnly: "English users only",
    sending: "Sending…",
    confirm: "This notification goes to every phone that allowed notifications. Send it?",
    done: (sent: number, total: number, removed: number) =>
      `Sent to ${sent} of ${total} phones${removed ? `; ${removed} old phones removed from the list` : ""}.`,
    errKeys: "The VAPID keys are missing in Vercel. Add NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY, then redeploy.",
    errEmpty: "Write both a title and a message.",
    errOther: "The notification could not be sent. Please try again.",
    ios: "iPhones get notifications only when the app is on the home screen (iOS 16.4 or newer).",
  },
};

const field =
  "mt-1 h-11 w-full rounded-xl border border-st-outline-v bg-white px-3 font-semibold text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary";

type Stats = { users: number; users_7d: number; subscribers: number };

export function AppTab({ sb, lang }: { sb: SupabaseClient; lang: Lang }) {
  const t = TEXT[lang];
  const [stats, setStats] = useState<Stats | null | "missing">(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("");
  const [who, setWho] = useState<"" | "ur" | "en">("");
  const [state, setState] = useState<{ busy: boolean; msg: string; bad: boolean }>({ busy: false, msg: "", bad: false });
  const ids = { title: useId(), body: useId(), url: useId(), who: useId() };

  const load = useCallback(async () => {
    const { data, error } = await sb.rpc("app_stats");
    setStats(error || !data ? "missing" : (data as Stats));
  }, [sb]);
  useEffect(() => {
    load();
  }, [load]);

  const send = async () => {
    if (!title.trim() || !body.trim()) return setState({ busy: false, msg: t.errEmpty, bad: true });
    if (!window.confirm(t.confirm)) return;
    setState({ busy: true, msg: "", bad: false });
    try {
      const { data } = await sb.auth.getSession();
      const token = data.session?.access_token;
      const res = await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token ?? ""}` },
        body: JSON.stringify({ title, body, url, lang: who }),
      });
      const out = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; sent?: number; total?: number; removed?: number };
      if (out.ok) {
        setState({ busy: false, msg: t.done(out.sent ?? 0, out.total ?? 0, out.removed ?? 0), bad: false });
        load();
      } else setState({ busy: false, msg: out.error === "keys" ? t.errKeys : out.error === "empty" ? t.errEmpty : t.errOther, bad: true });
    } catch {
      setState({ busy: false, msg: t.errOther, bad: true });
    }
  };

  const tile = (label: string, v: number | undefined) => (
    <div className="rounded-2xl bg-white p-4">
      <p className="latin text-3xl font-extrabold text-st-primary">{v ?? "—"}</p>
      <p className="mt-1 text-sm text-st-variant ur-tight">{label}</p>
    </div>
  );

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl bg-st-low p-4">
        {stats === "missing" ? (
          <p className="rounded-xl bg-st-secondary-fixed p-3 text-sm text-st-on ur-tight">{t.noTable}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {tile(t.users, stats?.users)}
            {tile(t.users7, stats?.users_7d)}
            {tile(t.subs, stats?.subscribers)}
          </div>
        )}
        <p className="mt-3 text-xs text-st-variant ur-tight">{t.usersNote}</p>
        <button type="button" onClick={load} className="mt-2 text-sm font-bold text-st-primary underline underline-offset-4">
          {t.refresh}
        </button>
      </section>

      <section className="rounded-2xl bg-st-low p-4">
        <h2 className="text-lg font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{t.send}</h2>
        <div className="mt-3 grid gap-3">
          <div>
            <label htmlFor={ids.title} className="block text-xs font-semibold text-st-variant ur-tight">
              {t.title}
            </label>
            <input id={ids.title} value={title} maxLength={80} onChange={(e) => setTitle(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor={ids.body} className="block text-xs font-semibold text-st-variant ur-tight">
              {t.body}
            </label>
            <textarea id={ids.body} value={body} maxLength={240} rows={3} onChange={(e) => setBody(e.target.value)} className={`${field} h-auto py-2 font-normal`} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={ids.url} className="block text-xs font-semibold text-st-variant ur-tight">
                {t.link}
              </label>
              <input id={ids.url} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="/ur/rates" className={`${field} latin`} />
              <p className="mt-1 text-xs text-st-variant ur-tight">{t.linkHint}</p>
            </div>
            <div>
              <label htmlFor={ids.who} className="block text-xs font-semibold text-st-variant ur-tight">
                {t.who}
              </label>
              <select id={ids.who} value={who} onChange={(e) => setWho(e.target.value as "" | "ur" | "en")} className={field}>
                <option value="">{t.all}</option>
                <option value="ur">{t.urOnly}</option>
                <option value="en">{t.enOnly}</option>
              </select>
            </div>
          </div>
          <button
            type="button"
            onClick={send}
            disabled={state.busy}
            className="h-12 rounded-full bg-st-primary px-6 font-bold text-white hover:bg-st-primary-c disabled:opacity-60"
          >
            {state.busy ? t.sending : t.send}
          </button>
          <p aria-live="polite" className={`text-sm font-semibold ur-tight ${state.bad ? "text-st-error" : "text-st-primary-c"}`}>
            {state.msg}
          </p>
          <p className="text-xs text-st-variant ur-tight">{t.ios}</p>
        </div>
      </section>
    </div>
  );
}
