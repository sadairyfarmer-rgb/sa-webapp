"use client";

import { useEffect, useState } from "react";
import { BUSINESS, formatRs, type Product, whatsappLink, type PublicLang } from "@/lib/site";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { MinusIcon, PlusIcon, PrintIcon, WhatsAppIcon } from "../Icons";
import { Logo } from "../Logo";
import { Segmented, inputClass, num } from "./ui";
import { useCatalog, useSettings } from "../CatalogProvider";

type Line = { key: number; item: string; name: string; qty: string; rate: string };

let nextKey = 1;
function newLine(products: Product[], item = products[0]?.id ?? "custom"): Line {
  const p = products.find((x) => x.id === item);
  return { key: nextKey++, item, name: "", qty: "1", rate: p ? String(p.price) : "" };
}

// `bare`: on the Bill page the banner already shows the title, so skip it here.
export function BillMaker({ lang, bare = false }: { lang: PublicLang; bare?: boolean }) {
  const t = TOOLS_TEXT[lang];
  const b = t.bill;
  const { products } = useCatalog();
  const settings = useSettings();
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [type, setType] = useState<"cash" | "credit">("cash");
  const [lines, setLines] = useState<Line[]>(() => [newLine(products)]);
  const [paid, setPaid] = useState("");

  // Today's date, set on the client so the static page never ships a stale one.
  useEffect(() => setDate(new Date().toISOString().slice(0, 10)), []);

  const itemName = (l: Line) =>
    l.item === "custom" ? l.name.trim() || b.custom : (products.find((p) => p.id === l.item)?.name[lang] ?? b.custom);
  const amount = (l: Line) => num(l.qty) * num(l.rate);
  const total = lines.reduce((s, l) => s + amount(l), 0);
  const received = type === "cash" && paid === "" ? total : num(paid);
  const balance = Math.max(0, total - received);

  function update(key: number, patch: Partial<Line>) {
    setLines((ls) =>
      ls.map((l) => {
        if (l.key !== key) return l;
        const next = { ...l, ...patch };
        if (patch.item && patch.item !== "custom") {
          next.rate = String(products.find((p) => p.id === patch.item)?.price ?? "");
        }
        return next;
      }),
    );
  }

  function printBill() {
    document.documentElement.dataset.print = "bill";
    window.print();
    delete document.documentElement.dataset.print;
  }

  const shareText = [
    `${BUSINESS.name} — ${b.msg}`,
    `${b.date}: ${date}`,
    customer.trim() ? `${b.customer}: ${customer.trim()}` : "",
    ...lines
      .filter((l) => amount(l) > 0)
      .map((l) => `• ${itemName(l)} × ${num(l.qty)} @ ${formatRs(num(l.rate))} = ${formatRs(amount(l))}`),
    `${b.total}: ${formatRs(total)}`,
    `${b.paid}: ${formatRs(received)}`,
    balance > 0 ? `${b.balance}: ${formatRs(balance)}` : "",
    `${b.type}: ${type === "cash" ? b.cash : b.credit}`,
  ]
    .filter(Boolean)
    .join("\n");

  const waTarget = phone.replace(/\D/g, "").replace(/^0/, "92");

  return (
    <section id="bill" className={`${bare ? "" : "my-6 lg:my-8 "}scroll-mt-28 rounded-[1.5rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(17,28,45,0.18)] sm:p-8`}>
      {!bare && (
        <>
          <h2 className="text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:leading-[1.8] [html[lang=ur]_&]:tracking-normal">{b.title}</h2>
          <p className="mt-1 max-w-[48ch] text-st-variant">{b.lead}</p>
        </>
      )}

      <div className={`${bare ? "" : "mt-6 "}grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12`}>
        {/* Form */}
        <div className="grid content-start gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label={b.customer} value={customer} onChange={setCustomer} />
            <TextField label={b.phone} value={phone} onChange={setPhone} inputMode="tel" latin />
            <TextField label={b.date} value={date} onChange={setDate} type="date" latin />
            <Segmented
              label={b.type}
              value={type}
              onChange={setType}
              options={[
                { value: "cash", label: b.cash },
                { value: "credit", label: b.credit },
              ]}
            />
          </div>

          <ul className="grid gap-3">
            {lines.map((l) => (
              <li key={l.key} className="grid grid-cols-2 gap-2 rounded-xl border border-st-outline-v p-3 sm:grid-cols-[1.6fr_0.7fr_1fr_auto]">
                <div className="col-span-2 grid gap-2 sm:col-span-1">
                  <select
                    aria-label={b.item}
                    value={l.item}
                    onChange={(e) => update(l.key, { item: e.target.value })}
                    className="h-12 w-full rounded-xl border border-st-outline-v bg-white px-3 font-semibold text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name[lang]}
                      </option>
                    ))}
                    <option value="custom">{b.custom}</option>
                  </select>
                  {l.item === "custom" && (
                    <input
                      aria-label={b.customName}
                      placeholder={b.customName}
                      value={l.name}
                      onChange={(e) => update(l.key, { name: e.target.value })}
                      className="h-12 w-full rounded-xl border border-st-outline-v bg-white px-3 text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary"
                    />
                  )}
                </div>
                <input
                  aria-label={b.qty}
                  inputMode="decimal"
                  value={l.qty}
                  onChange={(e) => update(l.key, { qty: e.target.value.replace(/[^0-9.]/g, "") })}
                  className={inputClass}
                />
                <input
                  aria-label={b.rate}
                  inputMode="decimal"
                  value={l.rate}
                  onChange={(e) => update(l.key, { rate: e.target.value.replace(/[^0-9.]/g, "") })}
                  className={inputClass}
                />
                <button
                  type="button"
                  aria-label={b.remove}
                  disabled={lines.length === 1}
                  onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))}
                  className="col-span-2 grid h-12 place-items-center rounded-xl border border-st-outline-v text-st-variant hover:border-st-error hover:text-st-error disabled:opacity-40 disabled:hover:border-st-outline-v disabled:hover:text-st-variant sm:col-span-1 sm:w-12"
                >
                  <MinusIcon className="size-5" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setLines((ls) => [...ls, newLine(products)])}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-st-outline font-bold text-st-on hover:border-st-primary"
          >
            <PlusIcon className="size-5" />
            {b.addLine}
          </button>
          <TextField
            label={b.paid}
            value={paid}
            onChange={(v) => setPaid(v.replace(/[^0-9.]/g, ""))}
            inputMode="decimal"
            placeholder={type === "cash" ? String(total) : "0"}
            latin
          />
        </div>

        {/* Bill preview: this is what prints. */}
        <div className="self-start">
          <article id="bill-sheet" className="rounded-2xl border border-st-outline-v bg-white p-6 shadow-[0_18px_40px_-18px_rgba(19,19,19,0.25)]">
            <header className="flex items-start justify-between gap-4 border-b-2 border-st-primary pb-4">
              <div>
                <Logo className="h-11" />
                <p className="latin mt-2 text-sm text-st-variant">{settings.phoneDisplay}</p>
              </div>
              <div className="text-end">
                <p className="text-xl font-black text-st-on">{b.heading}</p>
                <p className="latin text-sm text-st-variant">{date}</p>
                <p className={`mt-1 inline-block rounded-md px-2 py-0.5 text-xs font-bold ${type === "cash" ? "bg-st-primary-fixed text-st-primary-c" : "bg-st-secondary-fixed text-st-secondary"}`}>
                  {type === "cash" ? b.cash : b.credit}
                </p>
              </div>
            </header>
            {(customer || phone) && (
              <p className="mt-3 text-sm">
                <span className="text-st-variant">{b.customer}: </span>
                <span className="font-bold text-st-on">{customer}</span>
                {phone && <span className="latin text-st-variant"> · {phone}</span>}
              </p>
            )}
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-st-outline-v text-st-variant">
                  <th className="py-2 text-start font-semibold">{b.item}</th>
                  <th className="py-2 text-end font-semibold">{b.qty}</th>
                  <th className="py-2 text-end font-semibold">{b.rate}</th>
                  <th className="py-2 text-end font-semibold">{b.amount}</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.key} className="border-b border-st-low">
                    <td className="py-2 font-semibold text-st-on">{itemName(l)}</td>
                    <td className="latin py-2 text-end">{num(l.qty)}</td>
                    <td className="latin py-2 text-end">{num(l.rate).toLocaleString("en-PK")}</td>
                    <td className="latin py-2 text-end font-bold">{amount(l).toLocaleString("en-PK")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 grid gap-1 text-sm">
              <div className="flex justify-between">
                <dt className="font-bold text-st-on">{b.total}</dt>
                <dd className="latin text-2xl font-black text-st-on">{formatRs(total)}</dd>
              </div>
              <div className="flex justify-between text-st-variant">
                <dt>{b.paid}</dt>
                <dd className="latin font-bold">{formatRs(received)}</dd>
              </div>
              <div className={`flex justify-between ${balance > 0 ? "text-st-secondary" : "text-st-primary-c"}`}>
                <dt className="font-bold">{b.balance}</dt>
                <dd className="latin text-lg font-extrabold">{formatRs(balance)}</dd>
              </div>
            </dl>
            <p className="mt-5 border-t border-dashed border-st-outline-v pt-3 text-center text-sm text-st-variant">{b.thanks}</p>
          </article>

          <div className="no-print mt-4 grid grid-cols-2 gap-3">
            <a
              href={waTarget.length >= 11 ? `https://wa.me/${waTarget}?text=${encodeURIComponent(shareText)}` : whatsappLink(shareText, settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-st-primary px-2 text-sm font-bold text-white hover:bg-st-primary-c sm:gap-2 sm:text-base"
            >
              <WhatsAppIcon className="size-5 shrink-0" />
              {t.common.share}
            </a>
            <button
              type="button"
              onClick={printBill}
              className="flex h-12 items-center justify-center gap-2 rounded-xl border-[1.5px] border-st-primary font-bold text-st-on hover:bg-st-low"
            >
              <PrintIcon className="size-5" />
              {t.common.print}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  inputMode,
  placeholder,
  latin = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  inputMode?: "tel" | "decimal";
  placeholder?: string;
  latin?: boolean;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-st-variant ur-tight">{label}</span>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 h-12 w-full min-w-0 rounded-xl border border-st-outline-v bg-white px-3 text-lg text-st-on focus:border-st-primary focus:outline-none focus:ring-2 focus:ring-st-primary ${latin ? "latin" : ""}`}
      />
    </label>
  );
}
