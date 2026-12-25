"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Desktop header dropdown (Tools ▾, More ▾): opens on click, closes on a
// second click, Escape, a click outside or a page change.
export function NavDropdown({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 font-semibold text-cc-green transition-colors hover:bg-cc-mint 2xl:px-3.5 ${open ? "bg-cc-mint" : ""}`}
      >
        {label}
        <svg viewBox="0 0 24 24" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul id={id} className="absolute start-0 top-full z-40 mt-2 grid min-w-56 gap-0.5 rounded-2xl bg-white p-2 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.35)] ring-1 ring-cc-line">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="block whitespace-nowrap rounded-xl px-3 py-2 font-semibold text-cc-green hover:bg-cc-mint">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
