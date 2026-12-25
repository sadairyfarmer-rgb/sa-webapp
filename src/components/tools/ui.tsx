"use client";

import { useId } from "react";

export function num(value: string) {
  const n = parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export const inputClass =
  "latin h-12 w-full min-w-0 rounded-2xl border border-st-outline-v bg-white px-3 text-lg font-semibold text-st-on placeholder:font-normal placeholder:text-st-outline focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary";

export function NumberField({
  label,
  value,
  onChange,
  placeholder,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  suffix?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-st-variant ur-tight">
        {label}
      </label>
      {/* Numbers and their unit read left to right, so the unit never sits on the number in Urdu. */}
      <div dir="ltr" className="relative mt-1.5">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))}
          className={`${inputClass} ${suffix ? "pe-14" : ""}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-sm text-st-variant">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-st-variant ur-tight">{label}</legend>
      <div className="mt-1.5 flex gap-1 rounded-full bg-st-low p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`h-10 flex-1 rounded-full px-3 text-sm font-bold transition-colors ${
              value === o.value
                ? "bg-st-primary text-white shadow-[0_2px_6px_rgba(0,54,42,0.25)]"
                : "text-st-variant hover:bg-white hover:text-st-on"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ResultRow({
  label,
  value,
  strong = false,
  tone,
  text = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "good" | "bad";
  /** value is a sentence, not a number: normal-size text */
  text?: boolean;
}) {
  const color = tone === "good" ? "text-st-primary-c" : tone === "bad" ? "text-st-error" : "text-st-on";
  return (
    <div className={`flex items-baseline justify-between gap-4 py-2.5 ${strong ? "border-t-2 border-st-primary pt-3" : ""}`}>
      <dt className={`text-sm ur-tight ${strong ? "font-bold text-st-on" : "text-st-variant"}`}>{label}</dt>
      <dd className={text ? `text-end text-sm font-semibold ur-tight ${color}` : `latin text-end font-extrabold tracking-tight ${strong ? "text-3xl" : "text-xl"} ${color}`}>
        {value}
      </dd>
    </div>
  );
}

export function ToolFrame({
  id,
  title,
  lead,
  children,
  result,
}: {
  id: string;
  title: string;
  lead: string;
  children: React.ReactNode;
  result: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 py-6 lg:py-8">
      <div className="grid gap-6 rounded-[1.5rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)] sm:p-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
        <div>
          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.8] [html[lang=ur]_&]:tracking-normal">
            {title}
          </h2>
          <p className="mt-1 max-w-[48ch] text-st-variant">{lead}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">{children}</div>
        </div>
        <div className="self-start rounded-[1.25rem] bg-st-low p-5 sm:p-6">{result}</div>
      </div>
    </section>
  );
}

export function EmptyResult({ text }: { text: string }) {
  return <p className="py-6 text-center text-st-variant ur-tight">{text}</p>;
}
