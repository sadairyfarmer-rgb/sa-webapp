"use client";

import { useEffect, useState } from "react";
import type { PublicLang } from "@/lib/site";

// Installable app (PWA): registers the service worker (public/sw.js) and shows
// an "Install app" button only where the phone can install the site:
// Android / desktop Chrome get the browser's own install prompt; iPhone Safari
// gets the two-step "Share → Add to Home Screen" hint. Hidden once installed.

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const TEXT = {
  ur: {
    install: "ایپ انسٹال کریں",
    iosTitle: "آئی فون پر ایپ لگائیں",
    iosSteps: ["نیچے شیئر کا بٹن دبائیں (چوکور میں تیر)", "\"Add to Home Screen\" چنیں", "\"Add\" دبائیں"],
    close: "ٹھیک ہے",
  },
  ar: {
    install: "تثبيت التطبيق",
    iosTitle: "إضافة التطبيق إلى آيفون",
    iosSteps: ["اضغط على زر المشاركة (مربع بسهم)", "اختر «إضافة إلى الشاشة الرئيسية»", "اضغط على «إضافة»"],
    close: "حسنًا",
  },
  en: {
    install: "Install app",
    iosTitle: "Add the app on iPhone",
    iosSteps: ["Tap the Share button (square with an arrow)", 'Choose "Add to Home Screen"', 'Tap "Add"'],
    close: "OK",
  },
};

let registered = false;

// labelClassName lets the header hide the words on phones (icon only), where
// the Urdu label would make the header wider than the screen.
export function InstallApp({ lang, className = "", labelClassName = "" }: { lang: PublicLang; className?: string; labelClassName?: string }) {
  const t = TEXT[lang];
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [ios, setIos] = useState(false);
  const [showIos, setShowIos] = useState(false);

  useEffect(() => {
    if (!registered && "serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      registered = true;
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return;

    const ua = navigator.userAgent;
    const iPhone = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    // Only Safari can add to the home screen on older iOS; other iOS browsers show nothing.
    if (iPhone && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)) setIos(true);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const onInstalled = () => {
      setPrompt(null);
      setIos(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!prompt && !ios) return null;

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          if (prompt) {
            await prompt.prompt();
            await prompt.userChoice.catch(() => undefined);
            setPrompt(null);
          } else {
            setShowIos(true);
          }
        }}
        className={className}
        aria-label={t.install}
      >
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" />
        </svg>
        <span className={labelClassName}>{t.install}</span>
      </button>

      {showIos && (
        <div role="dialog" aria-modal="true" aria-labelledby="ios-install-title" className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4" onClick={() => setShowIos(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-cc-green shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 id="ios-install-title" className="text-lg font-bold">
              {t.iosTitle}
            </h2>
            <ol className="mt-3 grid list-decimal gap-1.5 ps-5 text-sm">
              {t.iosSteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <button type="button" onClick={() => setShowIos(false)} className="mt-4 h-11 w-full rounded-full bg-cc-green font-bold text-white">
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
