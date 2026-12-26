"use client";

import { useState } from "react";
import { PRODUCTS, formatRs, whatsappLink, type PublicLang } from "@/lib/site";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { WhatsAppIcon } from "../Icons";
import { EmptyResult, NumberField, ResultRow, ToolFrame, num } from "./ui";
import { useCatalog, useSettings } from "../CatalogProvider";

const MAT_L = 6.5;
const MAT_W = 4;

function plan(length: number, width: number) {
  // Try both orientations and keep the one that needs fewer mats.
  const a = { along: Math.ceil(length / MAT_L), across: Math.ceil(width / MAT_W), long: true };
  const b = { along: Math.ceil(length / MAT_W), across: Math.ceil(width / MAT_L), long: false };
  return a.along * a.across <= b.along * b.across ? a : b;
}

export function MatCalculator({ lang }: { lang: PublicLang }) {
  const wa = useSettings().whatsapp;
  const t = TOOLS_TEXT[lang];
  // The sizes above are the SA Cow Mat's; built-in values if it is hidden or removed on /admin.
  const { products } = useCatalog();
  const MAT = products.find((p) => p.id === "cow-mat") ?? PRODUCTS.find((p) => p.id === "cow-mat")!;
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const L = num(length);
  const W = num(width);
  const ready = L > 0 && W > 0;
  const p = ready ? plan(L, W) : null;
  const count = p ? p.along * p.across : 0;
  const cost = count * MAT.price;

  const message = [
    t.mat.msg,
    `• ${MAT.name[lang]} × ${count} ${MAT.unit[lang]}`,
    `${L} × ${W} ft`,
    `${t.mat.cost}: ${formatRs(cost)}`,
  ].join("\n");

  return (
    <ToolFrame
      id="mats"
      title={t.mat.title}
      lead={t.mat.lead}
      result={
        p ? (
          <>
            <MatPlan along={p.along} across={p.across} long={p.long} />
            <dl className="mt-4">
              <ResultRow label={t.mat.layout} value={`${p.along} × ${p.across}`} />
              <ResultRow label={t.mat.area} value={`${Math.round(L * W).toLocaleString("en-PK")} ft²`} />
              <ResultRow label={t.mat.mats} value={count.toLocaleString("en-PK")} />
              <ResultRow label={t.mat.cost} value={formatRs(cost)} strong />
            </dl>
            <p className="mt-2 text-xs text-st-variant ur-tight">{t.mat.note}</p>
            <a
              href={whatsappLink(message, wa)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl bg-st-primary font-bold text-white hover:bg-st-primary-c"
            >
              <WhatsAppIcon className="size-5" />
              {t.common.order}
            </a>
          </>
        ) : (
          <EmptyResult text={t.common.fill} />
        )
      }
    >
      <NumberField label={t.mat.length} value={length} onChange={setLength} placeholder="40" suffix="ft" />
      <NumberField label={t.mat.width} value={width} onChange={setWidth} placeholder="12" suffix="ft" />
    </ToolFrame>
  );
}

// A small floor plan of the mats, drawn to proportion (capped for big sheds).
function MatPlan({ along, across, long }: { along: number; across: number; long: boolean }) {
  const cols = Math.min(along, 24);
  const rows = Math.min(across, 12);
  const mw = long ? MAT_L : MAT_W;
  const mh = long ? MAT_W : MAT_L;
  const w = cols * mw;
  const h = rows * mh;
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      cells.push(
        <rect key={`${r}-${c}`} x={c * mw + 0.15} y={r * mh + 0.15} width={mw - 0.3} height={mh - 0.3} rx="0.35" fill="#6b4630" />,
      );
  return (
    <svg viewBox={`-0.5 -0.5 ${w + 1} ${h + 1}`} className="max-h-48 w-full" role="img" aria-label={`${along} × ${across}`}>
      <rect x="-0.5" y="-0.5" width={w + 1} height={h + 1} rx="0.6" fill="#e7e0d5" />
      {cells}
    </svg>
  );
}
