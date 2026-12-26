import Image from "next/image";
import Link from "next/link";
import { DICT, formatRs, whatsappLink, type PublicLang } from "@/lib/site";
import { HOME_TEXT } from "@/lib/home-text";
import { getCatalog } from "@/lib/catalog";
import { ProductArt } from "./ProductArt";
import { WhatsAppIcon } from "./Icons";

// Best-selling feeds: white cards on the oat-beige band, with the bag, the
// rate, what the feed helps with, and two buttons.
export async function ProductCards({ lang }: { lang: PublicLang }) {
  const t = DICT[lang];
  const h = HOME_TEXT[lang];
  const { products, settings } = await getCatalog();
  return (
    <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
      {products.map((p, i) => {
        const message = `${t.order.msg}\n• ${p.name[lang]} — ${formatRs(p.price)} / ${p.unit[lang]}`;
        return (
          <li
            key={p.id}
            className="rise lift flex flex-col rounded-[1.5rem] bg-white p-3.5 shadow-[0_14px_30px_-22px_rgba(0,0,0,0.35)]"
            style={{ "--d": `${i * 90}ms` } as React.CSSProperties}
          >
            <Link
              href={`/${lang}/products/${p.id}`}
              className="relative grid h-52 place-items-center overflow-hidden rounded-[1.1rem] bg-[radial-gradient(70%_70%_at_50%_60%,#fff_0%,var(--color-cc-cream)_100%)]"
            >
              {i === 0 && (
                <span className="absolute right-2.5 top-2.5 rounded-full bg-cc-green px-2.5 text-[11px] font-semibold text-white ur-tight">{h.products.best}</span>
              )}
              {p.kg && <span className="latin absolute left-2.5 top-2.5 rounded-full bg-cc-yellow px-2.5 py-0.5 text-[11px] font-bold text-cc-green">{p.kg} KG</span>}
              {p.photo ? (
                <Image src={p.photo} alt={p.name[lang]} width={900} height={1024} sizes="200px" className="h-48 w-auto object-contain transition-transform duration-500 hover:scale-105" />
              ) : (
                <ProductArt product={p} className="h-40 w-auto text-cc-green" />
              )}
            </Link>
            <div className="mt-3 flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">
                <Link href={`/${lang}/products/${p.id}`}>{p.name[lang]}</Link>
              </h3>
              <p className="shrink-0">
                <span className="latin text-xl font-extrabold text-cc-green">{formatRs(p.price)}</span>
                <span className="text-xs text-cc-muted"> / {p.unit[lang]}</span>
              </p>
            </div>
            {(h.gains[p.id] ?? []).length > 0 && (
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {h.gains[p.id].map((g) => (
                  <li key={g} className="rounded-full bg-cc-mint px-2.5 text-xs font-semibold text-cc-green ur-tight">
                    {g}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
              <Link
                href={`/${lang}/products/${p.id}`}
                className="grid h-11 place-items-center rounded-full border-[1.5px] border-cc-green text-sm font-bold text-cc-green transition-colors hover:bg-cc-mint"
              >
                {t.products.details}
              </Link>
              <a
                href={whatsappLink(message, settings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-cc-green text-sm font-bold text-white transition-colors hover:bg-cc-green-2"
              >
                <WhatsAppIcon className="size-4" />
                {h.products.order}
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
