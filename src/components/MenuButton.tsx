"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "./Icons";

// Phone menu: a round green button that drops a card of links under the header.
export function MenuButton({
  links,
  openLabel,
  closeLabel,
  whatsapp,
}: {
  links: { href: string; label: string }[];
  openLabel: string;
  closeLabel: string;
  whatsapp: { href: string; label: string };
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen(!open)}
        className="grid size-10 shrink-0 place-items-center rounded-full bg-cc-green text-white transition-transform active:scale-95 xl:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <>
          <button type="button" aria-label={closeLabel} onClick={() => setOpen(false)} className="fixed inset-0 top-16 z-20 bg-cc-green/30 xl:hidden" />
          {/* Height capped to the screen (minus the header and the bottom phone bar)
              and scrolls inside, so every link stays reachable. */}
          <nav id="site-menu" className="drawer-in absolute inset-x-3 top-full z-30 mt-1 max-h-[calc(100dvh-9.75rem-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain rounded-3xl bg-white p-3 shadow-[0_24px_50px_-20px_rgba(22,59,38,0.5)] lg:max-h-[calc(100dvh-5.5rem)] xl:hidden">
            <ul className="grid">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center rounded-2xl px-4 text-lg font-semibold text-cc-green hover:bg-cc-cream">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <a
              href={whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex h-12 items-center justify-center gap-2 rounded-full bg-cc-yellow font-bold text-cc-green"
            >
              <WhatsAppIcon className="size-5" />
              {whatsapp.label}
            </a>
          </nav>
        </>
      )}
    </>
  );
}
