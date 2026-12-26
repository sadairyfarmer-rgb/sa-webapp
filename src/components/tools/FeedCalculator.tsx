"use client";

import { useState } from "react";
import { PRODUCTS, formatRs, whatsappLink, type PublicLang } from "@/lib/site";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { WhatsAppIcon } from "../Icons";
import { EmptyResult, NumberField, ResultRow, Segmented, ToolFrame, num } from "./ui";
import { useCatalog, useSettings } from "../CatalogProvider";

const BAG_KG = 40;

export function FeedCalculator({ lang }: { lang: PublicLang }) {
  const wa = useSettings().whatsapp;
  const t = TOOLS_TEXT[lang];
  const bagProducts = useCatalog().products.filter((p) => p.kind === "bag");
  const FEEDS = bagProducts.length ? bagProducts : PRODUCTS.filter((p) => p.kind === "bag");
  const [productId, setProductId] = useState(FEEDS[0].id);
  const [animals, setAnimals] = useState("");
  const [kg, setKg] = useState("");
  const [period, setPeriod] = useState<"7" | "30">("30");

  const product = FEEDS.find((p) => p.id === productId) ?? FEEDS[0];
  const days = Number(period);
  const totalKg = num(animals) * num(kg) * days;
  const bagKg = product.kg ?? BAG_KG;
  const bags = Math.ceil(totalKg / bagKg);
  const cost = bags * product.price;
  const perAnimalDay = (num(kg) * product.price) / bagKg;
  const ready = totalKg > 0;

  const message = [
    t.feed.msg,
    `• ${product.name[lang]} × ${bags} ${product.unit[lang]}`,
    `${t.common.animals}: ${num(animals)} · ${num(kg)} kg/${t.common.perDay} · ${days} ${t.common.days}`,
    `${t.feed.cost}: ${formatRs(cost)}`,
  ].join("\n");

  return (
    <ToolFrame
      id="feed"
      title={t.feed.title}
      lead={t.feed.lead}
      result={
        ready ? (
          <>
            <dl>
              <ResultRow label={t.feed.totalKg} value={`${totalKg.toLocaleString("en-PK")} kg`} />
              <ResultRow label={t.feed.bags} value={bags.toLocaleString("en-PK")} />
              <ResultRow label={t.feed.perAnimalDay} value={formatRs(Math.round(perAnimalDay))} />
              <ResultRow label={t.feed.cost} value={formatRs(cost)} strong />
            </dl>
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
      <div className="sm:col-span-2">
        <Segmented
          label={t.feed.product}
          value={productId}
          onChange={setProductId}
          options={FEEDS.map((p) => ({ value: p.id, label: p.name[lang] }))}
        />
        <p className="mt-1.5 text-sm text-st-variant">
          <span className="latin font-bold text-st-on">{formatRs(product.price)}</span> / {product.unit[lang]} · <span className="latin">{bagKg} kg</span>
        </p>
      </div>
      <NumberField label={t.common.animals} value={animals} onChange={setAnimals} placeholder="20" />
      <NumberField label={t.feed.kgPerAnimal} value={kg} onChange={setKg} suffix="kg" />
      <div className="sm:col-span-2">
        <Segmented
          label={t.feed.period}
          value={period}
          onChange={setPeriod}
          options={[
            { value: "7", label: t.feed.week },
            { value: "30", label: t.feed.month },
          ]}
        />
      </div>
    </ToolFrame>
  );
}
