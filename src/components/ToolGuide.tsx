import type { PublicLang } from "@/lib/site";
import { TOOL_GUIDE, TOOL_SOURCES } from "@/lib/tool-seo";

// Plain "How it works", FAQ and sources under a feed balancing tool: text
// search engines and AI answers can read and quote.
export function ToolGuide({ lang, tool }: { lang: PublicLang; tool: "balance" | "hf" }) {
  const g = TOOL_GUIDE[lang][tool];
  return (
    <section className="mt-6 grid gap-6 rounded-[1.5rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)] sm:p-8 lg:grid-cols-2 lg:gap-10">
      <div>
        <h2 className="text-xl font-extrabold text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.9]">{g.title}</h2>
        <div className="mt-3 grid gap-3 text-[15px] leading-relaxed text-st-variant [html[lang=ur]_&]:leading-[2]">
          {g.paras.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
        <h3 className="mt-5 text-base font-bold text-st-on [html[lang=ur]_&]:leading-[1.9]">{g.sourcesTitle}</h3>
        <ul className="mt-2 grid gap-1.5 text-sm">
          {TOOL_SOURCES[tool].map((s) => (
            <li key={s.url} dir="ltr" className="latin text-start">
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-st-primary underline underline-offset-2 hover:text-st-primary-c">
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-xl font-extrabold text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.9]">{g.faqTitle}</h2>
        <div className="mt-3 grid gap-2">
          {g.faq.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-st-low p-3.5">
              <summary className="cursor-pointer font-semibold text-st-on [html[lang=ur]_&]:leading-[1.9]">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-st-variant [html[lang=ur]_&]:leading-[2]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
