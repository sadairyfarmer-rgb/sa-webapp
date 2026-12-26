import { DICT, formatRs, type PublicLang } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { Wave } from "./Logo";

// Orange rate board that runs across the page, like the stripe on the SA wall.
// The message after the rates and the phone number come from /admin settings.
export async function Ticker({ lang }: { lang: PublicLang }) {
  const t = DICT[lang];
  const { products, settings: s } = await getCatalog();
  const items = [
    ...products.map((p) => ({ k: p.id, a: p.name[lang], b: `${formatRs(p.price)} / ${p.unit[lang]}` })),
    { k: "delivery", a: s.tickerTitle[lang] || t.why.items[3].t, b: s.tickerText[lang] || t.why.items[3].d },
    { k: "wa", a: t.whatsappCta, b: s.phoneDisplay },
  ];
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it) => (
        <li key={it.k} className="flex items-center gap-3 px-6 whitespace-nowrap">
          <span className="font-extrabold">{it.a}</span>
          <span className="latin font-black">{it.b}</span>
          <Wave className="ms-4 h-4 w-10 shrink-0 opacity-70 [filter:brightness(0)]" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ticker relative overflow-hidden bg-orange py-3.5 text-ink">
      <div className="ticker-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
