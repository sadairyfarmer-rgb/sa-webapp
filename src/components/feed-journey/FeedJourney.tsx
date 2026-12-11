"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/site";
import { JOURNEY_TEXT } from "@/lib/feed-journey-text";
import type { Journey } from "./scene";

// The 3D feed journey: the scene (three.js, loaded on this page only) with a
// step card over it. If the phone cannot draw 3D, the steps show as a list.
export function FeedJourney({ lang }: { lang: Lang }) {
  const t = JOURNEY_TEXT[lang];
  const stepOf = (i: number) => t.stepOf.replace("{n}", String(i + 1));
  const host = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const api = useRef<Journey | null>(null);
  const [step, setStep] = useState(0);
  const [p, setP] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let alive = true;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) setPlaying(false);
    import("./scene")
      .then(({ mountJourney }) => {
        if (!alive || !host.current) return;
        try {
          api.current = mountJourney(host.current, {
            labels: t.steps.map((s) => s.lbl),
            reduced,
            avoid: () => card.current?.getBoundingClientRect() ?? null,
            onStep: setStep,
            onProgress: (v, on) => {
              setP(v);
              setPlaying(on);
            },
          });
          setState("ready");
          const m = location.hash.match(/^#step-([1-5])$/);
          if (m) {
            api.current.setPlay(false);
            api.current.go(+m[1] - 1);
          }
        } catch {
          setState("failed");
        }
      })
      .catch(() => alive && setState("failed"));
    return () => {
      alive = false;
      api.current?.dispose();
      api.current = null;
    };
  }, [t.steps]);

  const go = (i: number) => {
    api.current?.setPlay(false);
    api.current?.go(i);
  };
  const s = t.steps[step];

  if (state === "failed")
    return (
      <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <p className="mb-4 text-sm text-cc-muted">{t.noGl}</p>
        <ol className="grid gap-3">
          {t.steps.map((x, i) => (
            <li key={x.t} className="rounded-2xl bg-white p-4 shadow-[0_8px_20px_-16px_rgba(0,0,0,0.4)]">
              <p className="text-sm font-bold text-orange">{stepOf(i)}</p>
              <h2 className="text-xl font-bold text-cc-green [html[lang=ur]_&]:leading-[1.9]">{x.t}</h2>
              <p className="text-ink">{x.x}</p>
            </li>
          ))}
        </ol>
        <Link href={`/${lang}/order`} className="mt-5 flex h-12 items-center justify-center rounded-full bg-cc-green font-bold text-white">
          {t.order}
        </Link>
      </section>
    );

  return (
    <section
      className="relative isolate h-[calc(100svh-8.25rem-env(safe-area-inset-bottom))] min-h-[560px] overflow-hidden bg-[#a8d8f0] md:h-[calc(100svh-8.75rem-env(safe-area-inset-bottom))] lg:h-[calc(100svh-4.5rem)]"
      aria-roledescription="3D"
    >
      <div ref={host} className="absolute inset-0" />
      {state === "loading" && <p className="absolute inset-0 grid place-items-center text-lg text-cc-green">{t.loading}</p>}

      <button
        type="button"
        onClick={() => api.current?.overview()}
        className="absolute end-3 top-3 h-11 rounded-full bg-white/95 px-4 text-sm font-bold text-cc-green shadow-[0_6px_18px_-8px_rgba(0,0,0,0.4)] focus-visible:outline-3 focus-visible:outline-orange"
      >
        {t.all}
      </button>

      <div
        ref={card}
        aria-live="polite"
        className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-cc-cream px-4 pb-3 pt-2 shadow-[0_-12px_30px_-16px_rgba(0,0,0,0.45)] sm:px-5 md:inset-x-auto md:bottom-5 md:end-5 md:w-[400px] md:rounded-3xl"
      >
        <div className="flex justify-center gap-1.5" role="tablist">
          {t.steps.map((x, i) => (
            <button
              key={x.t}
              type="button"
              role="tab"
              aria-selected={i === step}
              aria-label={`${stepOf(i)}: ${x.t}`}
              onClick={() => go(i)}
              className="grid h-10 max-w-16 flex-1 place-items-center rounded-lg focus-visible:outline-3 focus-visible:outline-orange"
            >
              <span className="relative block h-1.5 w-full overflow-hidden rounded-full bg-cc-line">
                <span className="absolute inset-y-0 start-0 bg-cc-green-2" style={{ width: `${i < step ? 100 : i === step ? (p - step) * 100 : 0}%` }} />
              </span>
            </button>
          ))}
        </div>
        <p className="text-sm font-bold text-orange">{stepOf(step)}</p>
        <h1 className="text-[1.6rem] font-bold leading-[1.7] text-cc-green sm:text-3xl [html[lang=en]_&]:leading-tight">{s.t}</h1>
        <p className="mt-0.5 max-w-[44ch] text-[15px] leading-[2] text-ink [html[lang=en]_&]:leading-relaxed">{s.x}</p>
        {step === 4 && (
          <Link href={`/${lang}/order`} className="mt-2 flex h-12 items-center justify-center rounded-full bg-cc-green font-bold text-white hover:bg-cc-green-2">
            {t.order}
          </Link>
        )}
        <div className="mt-2 flex items-center gap-2">
          <button type="button" aria-label={t.prev} onClick={() => go(Math.max(0, step - 1))} className="latin grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-cc-line font-bold text-cc-green">
            {lang === "ur" ? "→" : "←"}
          </button>
          <button
            type="button"
            aria-label={t.play}
            onClick={() => api.current?.setPlay(!playing)}
            className="latin grid h-11 w-14 shrink-0 place-items-center rounded-full bg-orange font-bold text-white"
          >
            {playing ? "❚❚" : "▶"}
          </button>
          <input
            type="range"
            min={0}
            max={4.999}
            step={0.001}
            value={p}
            aria-label={t.hint}
            onChange={(e) => {
              api.current?.setPlay(false);
              api.current?.setP(+e.target.value);
            }}
            className="h-11 min-w-0 flex-1 accent-cc-green-2"
          />
          <button type="button" aria-label={t.next} onClick={() => go(Math.min(4, step + 1))} className="latin grid size-11 shrink-0 place-items-center rounded-full border-[1.5px] border-cc-line font-bold text-cc-green">
            {lang === "ur" ? "←" : "→"}
          </button>
        </div>
        <p className="mt-1 text-xs text-cc-muted">{t.hint}</p>
      </div>
    </section>
  );
}
