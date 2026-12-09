import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, whatsappLink, type Lang } from "@/lib/site";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { WhatsAppIcon } from "@/components/Icons";

// Farm feed & cost (باڑے کا حساب): design preview only, marked coming soon.
// No numbers and nothing that calculates yet; the tool is still being worked
// out with the owner.

const TEXT: Record<Lang, {
  title: string; lead: string; soon: string; preview: string;
  herd: string; herdF: string[]; total: string;
  mix: string; mixLead: string; group: string; animals: string; item: string; bags: string; bagKg: string; kg: string;
  items: string[]; addItem: string; addGroup: string; perAnimal: string;
  lab: string; labLead: string; labLink: string;
  costs: string; costF: string[]; costTotal: string;
  milk: string; milkF: string[];
  result: string; profit: string; resF: string[];
  notify: string; notifyMsg: string; meanwhile: string; balance: string; profitCalc: string;
}> = {
  ur: {
    title: "باڑے کا حساب",
    lead: "روزانہ ونڈا، چارہ، خرچہ اور دودھ — فی جانور خرچہ اور منافع ایک جگہ۔",
    soon: "جلد آ رہا ہے",
    preview: "یہ ٹول تیاری میں ہے۔ نیچے اس کا ڈیزائن دیکھیں۔",
    herd: "جانور",
    herdF: ["بھینسیں", "گائیں", "گابھن", "گابھن پھلن (پہلی بار)"],
    total: "کل جانور",
    mix: "روزانہ ونڈا (گروپ وار)",
    mixLead: "بوری × کلو فی بوری = کل کلو، اور فی جانور کتنا۔",
    group: "گروپ",
    animals: "جانور",
    item: "مال",
    bags: "بوری",
    bagKg: "کلو / بوری",
    kg: "کل کلو",
    items: ["پالا", "مکئی", "آٹا", "چورا", "چوکر"],
    addItem: "+ مال شامل کریں",
    addGroup: "+ گروپ شامل کریں",
    perAnimal: "کلو فی جانور",
    lab: "پالا کی لیب رپورٹ",
    labLead: "DM، CP، CF، TDN، ME اور چکنائی — جو فارمر دیکھتے ہیں۔",
    labLink: "لیب رپورٹ دیکھیں",
    costs: "روزانہ خرچہ",
    costF: ["ونڈا", "کٹر (چارہ)", "بھوسہ", "دوائی", "کرایہ / بجلی", "مزدوری", "تیل", "دیگر"],
    costTotal: "کل روزانہ خرچہ",
    milk: "چرائی اور دودھ",
    milkF: ["چرائی فی جانور", "دودھ روزانہ (من)", "ایک من = کلو", "دودھ کا ریٹ فی من"],
    result: "نتیجہ",
    profit: "روزانہ منافع",
    resF: ["فی جانور خرچہ روزانہ", "فی کلو دودھ لاگت", "دودھ کی آمدنی روزانہ", "ماہانہ منافع", "فی من لاگت", "دودھ فی جانور"],
    notify: "تیار ہونے پر مجھے بتائیں",
    notifyMsg: "السلام علیکم، باڑے کا حساب ٹول تیار ہو تو مجھے بتائیں۔",
    meanwhile: "تب تک یہ ٹول استعمال کریں:",
    balance: "فیڈ بیلنسنگ",
    profitCalc: "نفع نقصان کا حساب",
  },
  en: {
    title: "Farm feed & cost",
    lead: "Daily feed mix, fodder, costs and milk: cost and profit per animal in one place.",
    soon: "Coming soon",
    preview: "This tool is being made. Here is how it will look.",
    herd: "Animals",
    herdF: ["Buffaloes", "Cows", "Pregnant", "First-time pregnant"],
    total: "Total animals",
    mix: "Daily feed mix (by group)",
    mixLead: "Bags × kg per bag = total kg, and how much per animal.",
    group: "Group",
    animals: "Animals",
    item: "Item",
    bags: "Bags",
    bagKg: "kg / bag",
    kg: "Total kg",
    items: ["Pala", "Maize", "Atta", "Chowra", "Chokar"],
    addItem: "+ Add item",
    addGroup: "+ Add group",
    perAnimal: "kg per animal",
    lab: "Pala lab report",
    labLead: "DM, CP, CF, TDN, ME and fat: what farmers look at.",
    labLink: "See the lab report",
    costs: "Daily costs",
    costF: ["Feed mix", "Chopped fodder", "Straw", "Medicine", "Rent / power", "Labour", "Oil", "Other"],
    costTotal: "Total daily cost",
    milk: "Grazing and milk",
    milkF: ["Grazing per animal", "Milk per day (maund)", "1 maund = kg", "Milk rate per maund"],
    result: "Result",
    profit: "Profit per day",
    resF: ["Cost per animal per day", "Cost per kg of milk", "Milk income per day", "Profit per month", "Cost per maund", "Milk per animal"],
    notify: "Tell me when it is ready",
    notifyMsg: "Assalam o Alaikum, please tell me when the farm feed & cost tool is ready.",
    meanwhile: "Until then, use:",
    balance: "Feed balancing",
    profitCalc: "Profit calculator",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: `${TEXT[lang].title} · ${TEXT[lang].soon}`, description: TEXT[lang].lead };
}

const box = "flex h-11 items-center rounded-xl border-[1.5px] border-cc-line bg-white px-3 latin font-semibold text-cc-muted/60";
const heading = "flex items-center gap-2 text-lg font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]";

function Num({ n }: { n: number }) {
  return <span className="latin grid size-7 shrink-0 place-items-center rounded-full bg-cc-mint text-sm font-extrabold text-cc-green">{n}</span>;
}
function Field({ label }: { label: string }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-xs text-cc-muted ur-tight">{label}</p>
      <div className={`mt-1 ${box}`}>—</div>
    </div>
  );
}

export default async function FarmCostPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = TEXT[lang];
  const card = "rounded-[1.4rem] bg-white p-4 shadow-[0_10px_26px_-20px_rgba(0,0,0,0.35)] sm:p-6";

  return (
    <div className="bg-cc-cream">
      <SiteHeader lang={lang} path="/farm-cost" />
      <main>
        <div className="px-3 pt-1.5 sm:px-6">
          <div className="card-in relative isolate mx-auto max-w-3xl overflow-hidden rounded-[1.75rem] bg-cc-green px-5 pb-20 pt-7 text-white sm:px-8">
            <div aria-hidden className="absolute -end-16 -top-16 -z-10 size-56 rounded-full bg-cc-green-2" />
            <div aria-hidden className="absolute -start-20 -top-24 -z-10 size-52 rounded-full border-[16px] border-orange/70" />
            <span className="rise inline-block rounded-full bg-cc-yellow px-3 text-sm font-bold text-cc-green ur-tight">{t.soon}</span>
            <h1 className="rise mt-1 text-[2rem] font-bold leading-[1.8] sm:text-5xl [html[lang=en]_&]:font-extrabold [html[lang=en]_&]:leading-tight" style={{ "--d": "100ms" } as React.CSSProperties}>
              {t.title}
            </h1>
            <p className="rise mt-1 max-w-[44ch] text-sm text-white/80 sm:text-base" style={{ "--d": "200ms" } as React.CSSProperties}>
              {t.lead}
            </p>
          </div>
        </div>

        <div className="relative mx-auto -mt-14 grid max-w-3xl gap-3 px-3 pb-14 sm:px-6">
          {/* Coming soon notice */}
          <div className={`${card} border-2 border-dashed border-cc-yellow`}>
            <p className="font-bold text-cc-green ur-tight">{t.preview}</p>
            <a
              href={whatsappLink(t.notifyMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full bg-cc-green px-5 font-bold text-white hover:bg-cc-green-2"
            >
              <WhatsAppIcon className="size-5" />
              {t.notify}
            </a>
            <p className="mt-3 text-sm text-cc-muted ur-tight">
              {t.meanwhile}{" "}
              <Link href={`/${lang}/tools#balance`} className="font-bold text-cc-green underline underline-offset-4">
                {t.balance}
              </Link>
              {" · "}
              <Link href={`/${lang}/tools#profit`} className="font-bold text-cc-green underline underline-offset-4">
                {t.profitCalc}
              </Link>
            </p>
          </div>

          {/* Design preview: looks like the tool, does nothing yet. */}
          <div inert className="relative grid select-none gap-3">
            <span className="pointer-events-none absolute -top-1 end-3 z-10 rotate-3 rounded-full bg-cc-yellow px-3 py-0.5 text-xs font-bold text-cc-green shadow ur-tight">
              {t.soon}
            </span>

            <section className={card}>
              <h2 className={heading}>
                <Num n={1} />
                {t.herd}
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
                {t.herdF.map((l) => (
                  <Field key={l} label={l} />
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-cc-mint px-3 py-1.5 text-sm text-cc-green ur-tight">
                <span>{t.total}</span>
                <b className="latin">—</b>
              </div>
            </section>

            <section className={card}>
              <h2 className={heading}>
                <Num n={2} />
                {t.mix}
              </h2>
              <p className="text-xs text-cc-muted ur-tight">{t.mixLead}</p>
              <div className="mt-3 rounded-2xl border-[1.5px] border-cc-line p-3">
                <div className="grid grid-cols-[1fr_6rem] gap-2">
                  <Field label={t.group} />
                  <Field label={t.animals} />
                </div>
                <table className="mt-3 w-full table-fixed text-sm">
                  <thead>
                    <tr className="text-xs text-cc-muted">
                      <th className="w-[34%] pb-1 text-start font-semibold">{t.item}</th>
                      <th className="pb-1 font-semibold">{t.bags}</th>
                      <th className="pb-1 font-semibold">{t.bagKg}</th>
                      <th className="pb-1 font-semibold">{t.kg}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.items.map((it) => (
                      <tr key={it}>
                        <td className="py-1 font-semibold text-cc-green ur-tight">{it}</td>
                        <td className="p-1">
                          <div className={`${box} h-9 justify-center`}>—</div>
                        </td>
                        <td className="p-1">
                          <div className={`${box} h-9 justify-center`}>—</div>
                        </td>
                        <td className="latin p-1 text-center font-bold text-cc-muted/60">—</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-2 grid h-9 place-items-center rounded-xl border-[1.5px] border-dashed border-cc-green text-sm font-semibold text-cc-green ur-tight">{t.addItem}</div>
                <div className="mt-2 flex items-center justify-between rounded-xl bg-cc-mint px-3 py-1.5 text-sm text-cc-green ur-tight">
                  <span>
                    {t.bags} · {t.kg}
                  </span>
                  <b className="ur-tight">— {t.perAnimal}</b>
                </div>
              </div>
              <div className="mt-2 grid h-10 place-items-center rounded-xl border-[1.5px] border-dashed border-cc-green text-sm font-semibold text-cc-green ur-tight">{t.addGroup}</div>
            </section>

            <section className={card}>
              <h2 className={heading}>
                <Num n={3} />
                {t.lab}
              </h2>
              <p className="text-xs text-cc-muted ur-tight">{t.labLead}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["DM", "CP", "CF", "TDN", "ME", "Fat"].map((k) => (
                  <div key={k} className="rounded-xl bg-cc-mint py-2 text-center">
                    <b className="latin block text-lg text-cc-muted/60">—</b>
                    <span className="latin text-xs font-bold text-cc-green">{k}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className={card}>
              <h2 className={heading}>
                <Num n={4} />
                {t.costs}
              </h2>
              <div className="mt-2 grid gap-2">
                {t.costF.map((l) => (
                  <div key={l} className="grid grid-cols-[1fr_8rem] items-center gap-2">
                    <span className="text-sm ur-tight">{l}</span>
                    <div className={box}>—</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t-2 border-cc-green pt-2 font-bold text-cc-green ur-tight">
                <span>{t.costTotal}</span>
                <b className="latin text-lg">Rs —</b>
              </div>
            </section>

            <section className={card}>
              <h2 className={heading}>
                <Num n={5} />
                {t.milk}
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
                {t.milkF.map((l) => (
                  <Field key={l} label={l} />
                ))}
              </div>
            </section>

            <section className="rounded-[1.5rem] bg-cc-green p-4 text-white sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold [html[lang=ur]_&]:leading-[1.9]">
                <span className="latin grid size-7 place-items-center rounded-full bg-cc-yellow text-sm font-extrabold text-cc-green">6</span>
                {t.result}
              </h2>
              <div className="mt-2 flex items-center justify-between rounded-2xl bg-cc-yellow px-4 py-3 text-cc-green">
                <span className="font-bold ur-tight">{t.profit}</span>
                <b className="latin text-2xl font-extrabold">Rs —</b>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {t.resF.map((l) => (
                  <div key={l} className="rounded-xl border border-white/15 bg-white/[0.07] px-3 py-2">
                    <b className="latin block text-lg">—</b>
                    <span className="text-xs text-white/70 ur-tight">{l}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <Link
            href={`/${lang}/lab-report`}
            className="flex h-12 items-center justify-center rounded-full border-[1.5px] border-cc-green font-bold text-cc-green hover:bg-cc-mint"
          >
            {t.labLink}
          </Link>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
