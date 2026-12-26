"use client";

import { useState } from "react";
import { DICT, formatRs, whatsappLink, type PublicLang } from "@/lib/site";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "./Icons";
import { useCatalog, useSettings } from "./CatalogProvider";

// Quantity stepper + total for one product. On phones the total and the
// WhatsApp button sit in a bar fixed to the bottom of the screen.
export function ProductOrder({ lang, id }: { lang: PublicLang; id: string }) {
  const wa = useSettings().whatsapp;
  const t = DICT[lang];
  const p = useCatalog().products.find((x) => x.id === id)!;
  const [qty, setQty] = useState(1);
  const total = qty * p.price;
  const message = [
    t.slip.msgHello,
    `• ${p.name[lang]} × ${qty} ${p.unit[lang]} — ${formatRs(total)}`,
    `${t.slip.msgTotal}: ${formatRs(total)}`,
  ].join("\n");

  const step = "grid size-12 place-items-center text-white transition-colors hover:bg-white/10 disabled:opacity-35";
  return (
    <>
      <div className="flex items-end justify-between gap-4 border-y border-white/20 py-5">
        <div>
          <p className="latin whitespace-nowrap text-[2.6rem] font-black leading-none tracking-[-0.05em] text-orange-hi sm:text-6xl">{formatRs(p.price)}</p>
          <p className="mt-2 text-sm text-white/70">
            {t.products.per} {p.unit[lang]} · {t.product.todayRate}
          </p>
        </div>
        <div className="flex items-center overflow-hidden rounded-2xl border border-white/25" role="group" aria-label={t.slip.qty}>
          <button type="button" className={step} onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label={t.slip.less}>
            <MinusIcon className="size-5" />
          </button>
          <input
            inputMode="numeric"
            aria-label={t.slip.qty}
            value={qty}
            onChange={(e) => {
              const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
              setQty(Number.isFinite(n) && n > 0 ? Math.min(n, 999) : 1);
            }}
            className="latin h-12 w-12 border-x border-white/25 bg-transparent text-center text-lg font-extrabold text-white outline-none"
          />
          <button type="button" className={step} onClick={() => setQty((q) => Math.min(999, q + 1))} aria-label={t.slip.more}>
            <PlusIcon className="size-5" />
          </button>
        </div>
      </div>

      <div className="no-print fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 border-t border-white/15 bg-green-deep/95 px-4 py-3 backdrop-blur-sm lg:static lg:mt-6 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <div className="mx-auto flex max-w-6xl items-center gap-4">
          <div className="text-white">
            <p className="text-xs text-white/70">
              {t.product.total} (<span className="latin">{qty}</span> {p.unit[lang]})
            </p>
            <p className="latin whitespace-nowrap text-2xl font-black tracking-tight">{formatRs(total)}</p>
          </div>
          <a
            href={whatsappLink(message, wa)}
            target="_blank"
            rel="noopener noreferrer"
            className="ms-auto flex h-13 min-h-12 items-center gap-2 rounded-xl bg-[#25a65a] px-5 text-base font-bold text-white transition-colors hover:bg-green lg:px-7 lg:text-lg"
          >
            <WhatsAppIcon className="size-5" />
            {t.order.cta}
          </a>
        </div>
      </div>
    </>
  );
}
