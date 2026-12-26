"use client";

import { useState } from "react";
import { Clipboard, Pencil, ShoppingBasket, Trash2, X } from "lucide-react";
import { useSettings } from "@/components/CatalogProvider";
import { WhatsAppIcon } from "@/components/Icons";
import { DICT, whatsappLink, type PublicLang } from "@/lib/site";
import { money, rateDate, unitLabel, type summarize, type ShopItem } from "@/lib/feed-shop";
import type { Update } from "./Shop";

const labels = {
  ur: {
    empty: "جو چیز چاہیے، اس کے ساتھ «شامل کریں» دبائیں۔ پھر مقدار لکھیں۔", ask: "ریٹ پوچھیں",
    confirm: "براہِ کرم دستیابی، حتمی قیمت اور کرایہ بتا دیں۔", reference: "فہرست کے نقد ریٹ",
    note: "کرایہ الگ ہے۔ قیمت اور دستیابی کی تصدیق واٹس ایپ پر ہوگی۔", subtotal: "درج ریٹ کا مجموعہ",
    missing: "الگ ریٹ درکار", remove: "ہٹائیں", edit: "مقدار بدلیں", check: "مقدار درست کریں",
    copy: "فہرست کاپی کریں", copied: "کاپی ہو گئی", close: "واپس جائیں", optional: "(اختیاری)",
  },
  en: {
    empty: "Select Add beside an item, then enter the quantity.", ask: "Ask for price",
    confirm: "Please confirm availability, the final price and delivery charges.", reference: "Cash rate list",
    note: "Delivery is extra. We confirm price and availability on WhatsApp.", subtotal: "Priced items only",
    missing: "To be quoted", remove: "Remove", edit: "Edit quantity", check: "Check quantity",
    copy: "Copy list", copied: "Copied", close: "Back to shop", optional: "(optional)",
  },
  ar: {
    empty: "اضغط على «أضف» بجانب الصنف ثم أدخل الكمية.", ask: "اطلب السعر",
    confirm: "يرجى تأكيد التوفر والسعر النهائي وتكلفة التوصيل.", reference: "قائمة الأسعار النقدية",
    note: "التوصيل بتكلفة إضافية. نؤكد السعر والتوفر عبر واتساب.", subtotal: "مجموع الأصناف المسعّرة",
    missing: "أصناف بانتظار التسعير", remove: "حذف", edit: "تعديل الكمية", check: "تحقق من الكمية",
    copy: "نسخ القائمة", copied: "تم النسخ", close: "العودة إلى المتجر", optional: "(اختياري)",
  },
};

type Props = {
  lang: PublicLang;
  order: ReturnType<typeof summarize>;
  update: Update;
  edit: (p: ShopItem) => void;
  close?: () => void;
};

export default function Order({ lang, order, update, edit, close }: Props) {
  const { whatsapp } = useSettings();
  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState(false);
  const t = labels[lang];
  const slip = DICT[lang].slip;
  const { lines, valid, unpriced, subtotal } = order;
  const showTotal = valid && unpriced < lines.length;
  const totalLabel = unpriced ? t.subtotal : slip.total;
  const message = [
    slip.msgHello,
    `${t.reference} · ${rateDate(lang)}`,
    ...lines.map(({ p, quantity, paisa }) =>
      `• ${p[lang]} × ${quantity} ${unitLabel(p, lang)} — ${paisa === null ? t.ask : money(paisa / 100, lang)}`),
    showTotal && `${totalLabel} · ${money(subtotal, lang)}`,
    name.trim() && `${slip.msgName} · ${name.trim()}`,
    area.trim() && `${slip.msgArea} · ${area.trim()}`,
    t.confirm,
  ].filter(Boolean).join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(message);
    } catch { setManual(true); }
  }

  const field = "h-12 w-full min-w-0 rounded-xl border border-cc-line bg-white px-3 text-base placeholder:text-sm placeholder:text-cc-muted";
  return (
    <div className="flex max-h-[90dvh] flex-col overflow-hidden rounded-3xl border border-cc-line bg-white shadow-sm lg:max-h-[calc(100dvh-7rem)]">
      <div className="flex shrink-0 items-center gap-3 bg-cc-green px-5 py-4 text-white">
        <ShoppingBasket size={24} className="text-cc-yellow" aria-hidden />
        <h2 className="flex-1 text-lg font-bold">{slip.title}</h2>
        <span className="latin grid size-8 place-items-center rounded-full bg-cc-yellow font-bold text-cc-green">{lines.length}</span>
        {close && <button onClick={close} aria-label={t.close} className="grid size-10 cursor-pointer place-items-center"><X size={22} /></button>}
      </div>
      {lines.length === 0 ? (
        <div className="px-8 py-10 text-center text-cc-muted">
          <ShoppingBasket className="mx-auto mb-4 text-cc-green/55" size={42} strokeWidth={1.4} aria-hidden />
          <p>{t.empty}</p>
        </div>
      ) : (
        <div className="overflow-y-auto overscroll-contain px-4 pb-4">
          <ul className="divide-y divide-cc-line">
            {lines.map(({ p, quantity, paisa }) => (
              <li key={p.id} className="flex items-center gap-2 py-2.5 text-sm">
                <button type="button" className="min-w-0 flex-1 cursor-pointer text-start hover:underline"
                  aria-label={t.edit + " " + p[lang]} onClick={() => edit(p)}>
                  <span className="flex items-center gap-1.5 font-semibold">{p[lang]}<Pencil size={12} aria-hidden /></span>
                  <span className={quantity === null ? "text-red-800" : "text-cc-muted"}>
                    {quantity === null ? t.check : `${quantity} × ${unitLabel(p, lang)}`}
                  </span>
                </button>
                <bdi className="font-bold">{quantity === null ? "—" : paisa === null ? t.ask : money(paisa / 100, lang)}</bdi>
                <button onClick={() => update(p, null)} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl text-cc-muted hover:bg-red-50 hover:text-red-800"
                  aria-label={t.remove + " " + p[lang]}><Trash2 size={17} /></button>
              </li>
            ))}
          </ul>
          <div className="mb-3 rounded-xl bg-cc-mint p-3 text-sm">
            {showTotal && <p className="flex flex-wrap items-center justify-between gap-1 font-bold">{totalLabel} <bdi className="text-lg">{money(subtotal, lang)}</bdi></p>}
            {!valid && <p className="font-bold text-red-800">{t.check}</p>}
            {unpriced > 0 && <p className="font-semibold">{t.missing} · {unpriced}</p>}
            <p className="mt-1 text-cc-muted">{t.note}</p>
          </div>
          <div className="grid gap-2">
            <input className={field} aria-label={slip.name} placeholder={slip.name + " " + t.optional}
              maxLength={60} autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
            <input className={field} aria-label={slip.area} placeholder={slip.area + " " + t.optional}
              maxLength={120} value={area} onChange={e => setArea(e.target.value)} />
          </div>
          {valid && (
            <>
              <a href={whatsappLink(message, whatsapp)} target="_blank" rel="noopener noreferrer"
                className="mt-3 flex min-h-13 items-center justify-center gap-2 rounded-xl bg-green px-2 py-2 text-center font-bold text-white hover:bg-green-deep">
                <WhatsAppIcon className="size-5 shrink-0" />{slip.send}
              </a>
              <button className="mt-2 flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 text-sm font-semibold hover:underline" onClick={copy}>
                <Clipboard size={15} aria-hidden />{copied === message ? t.copied : t.copy}
              </button>
              {manual && <textarea className="w-full rounded-xl border p-2" aria-label={t.copy} readOnly value={message} onFocus={e => e.target.select()} />}
            </>
          )}
        </div>
      )}
    </div>
  );
}
