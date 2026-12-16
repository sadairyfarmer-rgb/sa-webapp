"use client";

import { createContext, useContext } from "react";
import { DEFAULT_SETTINGS, PRODUCTS } from "@/lib/site";
import { FEEDS } from "@/lib/nutrition";
import type { Catalog } from "@/lib/catalog";

// Hands the live catalogue (loaded on the server in the layout) to the
// interactive parts of the site: order slip, product order bar and tools.
const CatalogContext = createContext<Catalog>({ products: PRODUCTS, feeds: FEEDS, formulas: [], settings: DEFAULT_SETTINGS, live: false });

export function CatalogProvider({ value, children }: { value: Catalog; children: React.ReactNode }) {
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
export const useSettings = () => useContext(CatalogContext).settings;
