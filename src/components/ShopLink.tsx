import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import type { PublicLang } from "@/lib/site";

const label = {
  ur: ["فیڈ اور خام مال کی دکان", "مکئی، چوکر، کھل اور دیگر اشیا کے ریٹ دیکھیں اور آرڈر دیں"],
  en: ["Feed & farm shop", "Compare maize, bran, oil cakes and more, then order on WhatsApp"],
  ar: ["متجر الأعلاف ومستلزمات المزرعة", "قارن أسعار الذرة والنخالة والكسب وأرسل طلبك عبر واتساب"],
};

export function ShopLink({ lang }: { lang: PublicLang }) {
  const [title, lead] = label[lang];
  return (
    <Link href={`/${lang}/shop`} className="no-print mt-5 flex items-center gap-3 rounded-2xl bg-cc-green p-4 text-white hover:bg-cc-green-2 sm:gap-5 sm:px-6">
      <Store aria-hidden size={26} className="shrink-0 text-cc-yellow" />
      <span className="flex-1">
        <strong className="block text-lg">{title}</strong>
        <span className="text-sm text-white/85">{lead}</span>
      </span>
      <ArrowRight aria-hidden size={22} className="shrink-0 rtl:rotate-180" />
    </Link>
  );
}
