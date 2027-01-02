import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { SITE_URL } from "@/lib/seo";
import { LANGS } from "@/lib/site";
import { BLOG_POSTS } from "@/lib/blog";

import {directory,hub,isNew,route} from "@/lib/livestock";

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "", priority: 1.0, changeFrequency: "daily" },
  { path: "/shop", priority: 0.9, changeFrequency: "weekly" },
  { path: "/milk-mandi", priority: 0.9, changeFrequency: "daily" },
  { path: "/rates", priority: 0.9, changeFrequency: "daily" },
  { path: "/order", priority: 0.9, changeFrequency: "weekly" },
  { path: "/tools", priority: 0.9, changeFrequency: "weekly" },
  { path: "/bhains-colony", priority: 0.85, changeFrequency: "weekly" },
  {path:hub,priority:0.85,changeFrequency:"weekly"},
  ...directory.filter(([id])=>isNew(id)).map(([id])=>({path:route(id),priority:0.8,changeFrequency:"weekly" as const})),
  { path: "/feed-balancing", priority: 0.8, changeFrequency: "weekly" },
  { path: "/hf-feed-balancing", priority: 0.7, changeFrequency: "weekly" },
  { path: "/calf-starter", priority: 0.7, changeFrequency: "weekly" },
  { path: "/goat-kids", priority: 0.75, changeFrequency: "weekly" },
  { path: "/goat-feed", priority: 0.75, changeFrequency: "weekly" },
  { path: "/qurbani-feed", priority: 0.75, changeFrequency: "weekly" },
  { path: "/farm-cost", priority: 0.8, changeFrequency: "weekly" },
  { path: "/lab-report", priority: 0.8, changeFrequency: "weekly" },
  { path: "/feed-journey", priority: 0.7, changeFrequency: "monthly" },
  { path: "/bill", priority: 0.7, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/terms", priority: 0.4, changeFrequency: "monthly" },
  ...BLOG_POSTS.map((p) => ({ path: `/blog/${p.slug}`, priority: 0.75, changeFrequency: "monthly" as const })),
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const route of STATIC_ROUTES) {
    for (const lang of LANGS) {
      entries.push({
        url: `${SITE_URL}/${lang}${route.path}`,
        lastModified: BLOG_POSTS.find((post) => route.path === `/blog/${post.slug}`)?.publishedAt ?? now,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages: {
            ur: `${SITE_URL}/ur${route.path}`,
            ar: `${SITE_URL}/ar${route.path}`,
            en: `${SITE_URL}/en${route.path}`,
          },
        },
      });
    }
  }

  for (const product of products) {
    const path = `/products/${product.id}`;
    for (const lang of LANGS) {
      entries.push({
        url: `${SITE_URL}/${lang}${path}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.85,
        alternates: {
          languages: {
            ur: `${SITE_URL}/ur${path}`,
            ar: `${SITE_URL}/ar${path}`,
            en: `${SITE_URL}/en${path}`,
          },
        },
      });
    }
  }

  return entries;
}
