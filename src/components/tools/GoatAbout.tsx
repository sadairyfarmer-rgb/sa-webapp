import type { PublicLang } from "@/lib/site";

// Plain, server-rendered text about the goat calculators. The calculators
// themselves are built in the browser, so without this the page HTML that
// search engines and AI crawlers read is almost empty.

type Block = { h: string; p: string; faqTitle: string; faq: { q: string; a: string }[] };

const KIDS: Record<PublicLang, Block> = {
  ur: {
    h: "یہ کیلکولیٹر کیا بتاتا ہے",
    p: "بکری کے بچے (میمنے) کی عمر اور وزن لکھیں: یہ دودھ، سٹارٹر اور دودھ چھڑانے کے بعد گروور خوراک کی روزانہ مقدار اور خرچہ دکھاتا ہے، تاکہ ہر بچے کی خوراک کا ریکارڈ رکھا جا سکے۔",
    faqTitle: "عام سوالات",
    faq: [
      { q: "یہ کیلکولیٹر کس کے لیے ہے؟", a: "پاکستان کے بکری پالنے والوں کے لیے، جو بچوں کو دودھ، سٹارٹر اور گروور خوراک کا روزانہ حساب رکھنا چاہتے ہیں۔" },
      { q: "کیا یہ مفت ہے؟", a: "جی ہاں، یہ کیلکولیٹر مفت ہے اور اردو، انگریزی اور عربی میں چلتا ہے۔" },
      { q: "کیا یہ ماہر کی جگہ لے سکتا ہے؟", a: "نہیں، یہ اندازہ ہے۔ خوراک میں بڑی تبدیلی سے پہلے ڈاکٹر یا ماہرِ غذائیت سے مشورہ کریں۔" },
    ],
  },
  en: {
    h: "What this calculator shows",
    p: "Enter a goat kid's age and weight to see the daily amount and cost of milk, starter and, after weaning, grower feed, so you can keep a feeding record for each kid.",
    faqTitle: "Common questions",
    faq: [
      { q: "Who is this calculator for?", a: "Goat keepers in Pakistan who want a daily plan for milk, starter and grower feed for their kids." },
      { q: "Is it free?", a: "Yes. The calculator is free and works in Urdu, English and Arabic." },
      { q: "Does it replace an expert?", a: "No, it gives estimates. Ask a vet or nutritionist before a big change to feeding." },
    ],
  },
  ar: {
    h: "ماذا تعرض هذه الحاسبة",
    p: "أدخل عمر الجدي ووزنه لترى الكمية اليومية وتكلفة الحليب والعلف البادئ، ثم علف النمو بعد الفطام، لتحتفظ بسجل تغذية لكل جدي.",
    faqTitle: "أسئلة شائعة",
    faq: [
      { q: "لمن هذه الحاسبة؟", a: "لمربي الماعز في باكستان الذين يريدون خطة يومية للحليب والعلف البادئ وعلف النمو للجداء." },
      { q: "هل هي مجانية؟", a: "نعم، الحاسبة مجانية وتعمل بالأردية والإنجليزية والعربية." },
      { q: "هل تغني عن الخبير؟", a: "لا، هي تقديرات. استشر الطبيب البيطري أو أخصائي التغذية قبل أي تغيير كبير في التغذية." },
    ],
  },
};

const FEED: Record<PublicLang, Block> = {
  ur: {
    h: "یہ کیلکولیٹر کیا بتاتا ہے",
    p: "بکروں کی فربہ کاری، دودھ دینے والی بکریوں اور آخری مہینوں کی گابھن بکریوں کی روزانہ خوراک کا حساب: وزن بڑھوتری، دودھ کی آمدنی اور خوراک کا خرچہ ایک جگہ۔",
    faqTitle: "عام سوالات",
    faq: [
      { q: "یہ کیلکولیٹر کس کے لیے ہے؟", a: "پاکستان میں بکرے پالنے، بکری کا دودھ بیچنے اور گابھن بکریوں کی دیکھ بھال کرنے والوں کے لیے۔" },
      { q: "کیا یہ مفت ہے؟", a: "جی ہاں، یہ کیلکولیٹر مفت ہے اور اردو، انگریزی اور عربی میں چلتا ہے۔" },
      { q: "کیا یہ ماہر کی جگہ لے سکتا ہے؟", a: "نہیں، یہ اندازہ ہے۔ خوراک میں بڑی تبدیلی سے پہلے ڈاکٹر یا ماہرِ غذائیت سے مشورہ کریں۔" },
    ],
  },
  en: {
    h: "What this calculator shows",
    p: "Plan daily feed for fattening goats, milking does and does in late pregnancy: weight gain, milk income and feed cost in one place.",
    faqTitle: "Common questions",
    faq: [
      { q: "Who is this calculator for?", a: "Goat keepers in Pakistan who fatten goats, sell goat milk or care for pregnant does." },
      { q: "Is it free?", a: "Yes. The calculator is free and works in Urdu, English and Arabic." },
      { q: "Does it replace an expert?", a: "No, it gives estimates. Ask a vet or nutritionist before a big change to feeding." },
    ],
  },
  ar: {
    h: "ماذا تعرض هذه الحاسبة",
    p: "خطط للتغذية اليومية لماعز التسمين والماعز الحلوب والماعز في أواخر الحمل: زيادة الوزن وعائد الحليب وتكلفة العلف في مكان واحد.",
    faqTitle: "أسئلة شائعة",
    faq: [
      { q: "لمن هذه الحاسبة؟", a: "لمربي الماعز في باكستان الذين يسمّنون الماعز أو يبيعون حليبها أو يرعون الماعز الحوامل." },
      { q: "هل هي مجانية؟", a: "نعم، الحاسبة مجانية وتعمل بالأردية والإنجليزية والعربية." },
      { q: "هل تغني عن الخبير؟", a: "لا، هي تقديرات. استشر الطبيب البيطري أو أخصائي التغذية قبل أي تغيير كبير في التغذية." },
    ],
  },
};

export function goatAbout(lang: PublicLang, kids: boolean) {
  return (kids ? KIDS : FEED)[lang];
}

export function GoatAbout({ lang, kids }: { lang: PublicLang; kids: boolean }) {
  const b = goatAbout(lang, kids);
  return (
    <section className="mx-auto max-w-6xl px-3 pb-10 sm:px-6">
      <div className="rounded-[1.5rem] bg-white p-5 sm:p-8">
        <h2 className="text-xl font-bold text-cc-green sm:text-2xl [html[lang=ur]_&]:leading-[1.9]">{b.h}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-ink [html[lang=ur]_&]:leading-[2.1]">{b.p}</p>
        <h3 className="mt-5 text-lg font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">{b.faqTitle}</h3>
        <div className="mt-2 grid gap-2">
          {b.faq.map((f) => (
            <details key={f.q} className="rounded-2xl bg-cc-cream px-4 py-3">
              <summary className="cursor-pointer font-bold text-ink [html[lang=ur]_&]:leading-[1.9]">{f.q}</summary>
              <p className="mt-2 text-[15px] leading-relaxed text-ink [html[lang=ur]_&]:leading-[2.1]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
