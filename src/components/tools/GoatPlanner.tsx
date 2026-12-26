"use client";

import { useEffect, useRef } from "react";
import type { PublicLang } from "@/lib/site";
import { useCatalog } from "../CatalogProvider";
import { mountGoats } from "./goat-app";
import "./goat.css";

export function GoatPlanner({ lang, kids }: { lang: PublicLang; kids: boolean }) {
  const { feeds } = useCatalog();
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    return mountGoats(host.current, lang, kids, feeds);
  }, [lang, kids, feeds]);
  return <div ref={host} className="sa-goat" />;
}
