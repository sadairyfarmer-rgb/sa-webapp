"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/site";
import { whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";

// Phones: an app-style toolbar fixed to the bottom of every page, and a round
// WhatsApp button in the corner just above it (on wide screens only the
// WhatsApp button shows).

const TEXT = {
  ur: { home: "ہوم", balance: "فیڈ بیلنسنگ", farm: "باڑے کا حساب", profit: "نفع نقصان", tools: "ٹولز", order: "آرڈر", wa: "واٹس ایپ کریں", nav: "اہم صفحات" },
  en: { home: "Home", balance: "Feed balance", farm: "Farm cost", profit: "Profit", tools: "Tools", order: "Order", wa: "WhatsApp us", nav: "Main pages" },
};

const icon = "size-[22px]";
const ICONS = {
  home: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden>
      <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1v-9.5Z" />
    </svg>
  ),
  balance: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 4v16M7 20h10M5 8h14M5 8l-2.5 6a3 3 0 0 0 5 0L5 8Zm14 0-2.5 6a3 3 0 0 0 5 0L19 8Z" />
    </svg>
  ),
  farm: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7h7M8.5 11h1M12 11h0M15.5 11h0M8.5 14.5h1M12 14.5h0M15.5 14.5h0M8.5 18h1M12 18h3.5" />
    </svg>
  ),
  profit: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 19h16M6 15l4-4 3 3 5-6" />
      <path d="M14 8h4v4" />
    </svg>
  ),
  tools: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="4" width="7" height="7" rx="2" />
      <rect x="13" y="4" width="7" height="7" rx="2" />
      <rect x="4" y="13" width="7" height="7" rx="2" />
      <rect x="13" y="13" width="7" height="7" rx="2" />
    </svg>
  ),
  order: (
    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden>
      <path d="M5 8h14l-1 12H6L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  ),
};

export function MobileToolbar({ lang, whatsapp }: { lang: Lang; whatsapp: string }) {
  const t = TEXT[lang];
  const path = usePathname();
  // Feed Balancing and Profit live on the Tools page under #balance and #profit.
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [path]);
  const onTools = path === `/${lang}/tools`;
  // The product order bar already has WhatsApp; on the feed journey the button would cover the step controls.
  const onProduct = path.includes("/products/") || path.endsWith("/feed-journey");
  // The 3D feed journey is a full-screen page with its own controls at the bottom.
  if (path.endsWith("/feed-journey")) return null;
  const items = [
    { key: "home", href: `/${lang}`, label: t.home, active: path === `/${lang}` },
    { key: "balance", href: `/${lang}/tools#balance`, label: t.balance, active: onTools && hash === "#balance" },
    { key: "farm", href: `/${lang}/farm-cost`, label: t.farm, active: path === `/${lang}/farm-cost` },
    { key: "profit", href: `/${lang}/tools#profit`, label: t.profit, active: onTools && hash === "#profit" },
    { key: "tools", href: `/${lang}/tools`, label: t.tools, active: onTools && hash !== "#balance" && hash !== "#profit" },
    { key: "order", href: `/${lang}/order`, label: t.order, active: path === `/${lang}/order` },
  ] as const;

  return (
    <>
      {!onProduct && (
      <a
        href={whatsappLink(undefined, whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.wa}
        className="no-print fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] end-4 z-40 grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_12px_28px_-8px_rgba(0,0,0,0.45)] transition-transform hover:scale-105 lg:bottom-6"
      >
        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-30 [animation-duration:2.4s]" />
        <WhatsAppIcon className="relative size-7" />
      </a>
      )}
      <nav
        aria-label={t.nav}
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-cc-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-6">
          {items.map((it) => (
            <li key={it.key}>
              <Link
                href={it.href}
                onClick={() => setHash(it.href.includes("#") ? it.href.slice(it.href.indexOf("#")) : "")}
                aria-current={it.active ? "page" : undefined}
                className={`flex h-[4.25rem] flex-col items-center justify-center gap-0.5 px-0.5 text-[10.5px] font-semibold leading-tight transition-colors ${
                  it.active ? "text-cc-green" : "text-cc-muted hover:text-cc-green"
                }`}
              >
                <span className={`grid h-8 w-11 place-items-center rounded-full transition-colors ${it.active ? "bg-cc-mint" : ""}`}>{ICONS[it.key]}</span>
                <span className="text-center leading-[1.15] [html[lang=ur]_&]:text-[11px] [html[lang=ur]_&]:leading-[1.3]">{it.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
