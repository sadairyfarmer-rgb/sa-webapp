"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChevronDown, Globe2 } from "lucide-react";
import { LANGS, type PublicLang } from "@/lib/site";

const names = { ur: "اردو", en: "English", ar: "العربية" };
const labels = { ur: "زبان تبدیل کریں", en: "Change language", ar: "تغيير اللغة" };

export function LanguageMenu({ lang, path }: { lang: PublicLang; path: string }) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const outside = (event: Event) => { if (!el.contains(event.target as Node)) el.open = false; };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") el.open = false; };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <details ref={menu} className="relative ms-auto shrink-0 text-sm text-cc-green xl:ms-0">
      <summary aria-label={labels[lang]} className="flex h-10 cursor-pointer list-none items-center gap-1 rounded-full border border-cc-line bg-white px-2 font-semibold hover:border-cc-green [&::-webkit-details-marker]:hidden">
        <Globe2 aria-hidden size={16} />
        <span className="max-[374px]:hidden">{names[lang]}</span>
        <ChevronDown aria-hidden size={13} />
      </summary>
      <nav aria-label={labels[lang]} className="absolute end-0 top-full z-50 mt-2 grid w-36 rounded-2xl border border-cc-line bg-white p-2 shadow-lg">
        {LANGS.filter(id => path !== "/admin" || id !== "ar").map(id => (
          <Link key={id} href={`/${id}${path}`} lang={id} hrefLang={id} aria-current={lang === id ? "page" : undefined}
            onClick={() => { if (menu.current) menu.current.open = false; }}
            className="rounded-xl px-3 py-2.5 text-center font-semibold hover:bg-cc-mint aria-[current=page]:bg-cc-green aria-[current=page]:text-white">
            {names[id]}
          </Link>
        ))}
      </nav>
    </details>
  );
}
