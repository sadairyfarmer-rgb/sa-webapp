"use client";

import { useRef, useState } from "react";
import { Copy, MessageCircle, Share2, X } from "lucide-react";
import type { PublicLang } from "@/lib/site";

const labels = {
  ur: ["شیئر کریں", "واٹس ایپ", "لنک کاپی کریں", "لنک کاپی ہو گیا", "لنک منتخب ہے، اسے کاپی کریں", "بند کریں"],
  en: ["Share", "WhatsApp", "Copy link", "Link copied", "Copy the selected link", "Close"],
  ar: ["مشاركة", "واتساب", "نسخ الرابط", "تم نسخ الرابط", "انسخ الرابط المحدد", "إغلاق"],
};

export function ArticleShare({ lang, slug, title, compact = false }: {
  lang: PublicLang; slug: string; title: string; compact?: boolean;
}) {
  const [share, whatsapp, copy, done, manual, close] = labels[lang];
  const [notice, setNotice] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const url = `https://www.cattlecolony.com/${lang}/blog/${encodeURIComponent(slug)}`;
  const wa = "https://wa.me/?text=" + encodeURIComponent(title + "\n" + url);

  function openOptions() {
    setNotice("");
    if (!dialog.current?.open) dialog.current?.showModal();
  }

  async function shareArticle() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: title, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    openOptions();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setNotice(done);
    } catch {
      openOptions();
      field.current?.focus();
      field.current?.select();
      setNotice(manual);
    }
  }

  const pill = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold leading-loose focus-visible:outline-2 focus-visible:outline-offset-2";
  const alternatives = (
    <>
      <a className={pill + " bg-emerald-700 text-white hover:bg-emerald-800"} href={wa} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={17} aria-hidden />{whatsapp}
      </a>
      <button type="button" className={pill + " border border-cc-line bg-white text-cc-green hover:bg-cc-mint"} onClick={copyLink}>
        <Copy size={16} aria-hidden />{copy}
      </button>
    </>
  );
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button type="button" onClick={shareArticle} className={pill + " bg-cc-green text-white hover:opacity-90"}>
        <Share2 size={17} aria-hidden />{share}
      </button>
      {!compact && alternatives}
      {!compact && notice === done && <span role="status" className="text-sm text-cc-green">{notice}</span>}
      <dialog ref={dialog} aria-label={share} onClose={() => setNotice("")}
        className="m-auto w-[92%] max-w-md rounded-3xl bg-white p-5 text-start text-cc-green shadow-xl backdrop:bg-black/50">
        <div className="flex items-center justify-between gap-3">
          <strong>{share}</strong>
          <button type="button" aria-label={close} onClick={() => dialog.current?.close()} className="rounded-full bg-cc-mint p-3"><X size={18} /></button>
        </div>
        <p className="my-3 font-bold leading-loose">{title}</p>
        <input ref={field} aria-label={copy} readOnly dir="ltr" value={url} onFocus={e => e.target.select()} className="mb-4 w-full rounded-xl border border-cc-line p-3 text-sm" />
        <div className="flex flex-wrap gap-2">{alternatives}</div>
        <p role="status" className="mt-2 text-sm leading-loose">{notice}</p>
      </dialog>
    </div>
  );
}
