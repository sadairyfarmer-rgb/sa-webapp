"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";

// Inside the installed app (PWA) only:
// 1. counts this phone once as an app user (random ID, no personal data),
// 2. offers to turn on notifications sent from the admin page, and keeps the
//    phone's push address up to date once allowed.
// Database side: supabase/app-push.sql (track_app_user, register_push).

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const DEVICE_KEY = "sa-device-id";
const LATER_KEY = "sa-push-later";

const TEXT = {
  ur: {
    title: "نئے ریٹ اور اعلانات کی اطلاع",
    body: "فیڈ کے نئے ریٹ اور ضروری اعلانات سیدھے فون پر پائیں۔",
    allow: "اجازت دیں",
    later: "بعد میں",
  },
  en: {
    title: "Get rate updates",
    body: "Get new feed rates and important news straight on your phone.",
    allow: "Allow",
    later: "Later",
  },
};

function rpc(name: string, body: Record<string, string>) {
  if (!URL_ || !KEY) return Promise.resolve();
  return fetch(`${URL_}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
    .then(() => undefined)
    .catch(() => undefined);
}

function keyBytes(base64: string) {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function saveSubscription(lang: Lang) {
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }));
  const json = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  if (!json.endpoint || !json.keys?.p256dh || !json.keys.auth) return;
  await rpc("register_push", { p_endpoint: json.endpoint, p_p256dh: json.keys.p256dh, p_auth: json.keys.auth, p_lang: lang });
}

export function AppNotify({ lang }: { lang: Lang }) {
  const t = TEXT[lang];
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!standalone) return;

    // 1. Count this phone (once per app open).
    let id = "";
    try {
      id = localStorage.getItem(DEVICE_KEY) || "";
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(DEVICE_KEY, id);
      }
    } catch {}
    const ua = navigator.userAgent;
    const platform = /iPhone|iPad|iPod/.test(ua) ? "ios" : /Android/.test(ua) ? "android" : "desktop";
    if (id) rpc("track_app_user", { p_device: id, p_platform: platform, p_lang: lang });

    // 2. Notifications.
    if (!VAPID || !("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
    if (Notification.permission === "granted") {
      saveSubscription(lang).catch(() => undefined);
      return;
    }
    if (Notification.permission === "denied") return;
    let later = 0;
    try {
      later = Number(localStorage.getItem(LATER_KEY) || 0);
    } catch {}
    if (Date.now() - later > 7 * 24 * 3600 * 1000) setAsk(true);
  }, [lang]);

  if (!ask) return null;

  const allow = async () => {
    setAsk(false);
    try {
      if ((await Notification.requestPermission()) === "granted") await saveSubscription(lang);
    } catch {}
  };
  const notNow = () => {
    setAsk(false);
    try {
      localStorage.setItem(LATER_KEY, String(Date.now()));
    } catch {}
  };

  return (
    <div
      role="dialog"
      aria-labelledby="app-notify-title"
      className="no-print fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 mx-auto max-w-md rounded-2xl bg-white p-4 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.4)] ring-1 ring-cc-line lg:bottom-6"
    >
      <p id="app-notify-title" className="font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">
        {t.title}
      </p>
      <p className="mt-1 text-sm text-ink ur-tight">{t.body}</p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={allow} className="h-11 flex-1 rounded-full bg-cc-green font-bold text-white hover:bg-cc-green-2">
          {t.allow}
        </button>
        <button type="button" onClick={notNow} className="h-11 flex-1 rounded-full border border-cc-line font-bold text-cc-green hover:border-cc-green">
          {t.later}
        </button>
      </div>
    </div>
  );
}
