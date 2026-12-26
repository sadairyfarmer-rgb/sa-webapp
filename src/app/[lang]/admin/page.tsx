import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { jakarta } from "@/lib/fonts";
import { SiteHeader } from "@/components/SiteChrome";
import { AdminApp } from "@/components/admin/AdminApp";
import { ADMIN_TEXT } from "@/components/admin/admin-text";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang) || lang === "ar") notFound();
  return (
    <>
      <SiteHeader lang={lang} path="/admin" />
      <div className={`stitch ${jakarta.variable} min-h-[70vh] bg-st-surface`}>
        <main className="mx-auto max-w-4xl px-3 py-8 sm:px-6">
          <h1 className="mb-6 text-3xl font-extrabold tracking-[-0.02em] text-st-on [html[lang=ur]_&]:font-bold [html[lang=ur]_&]:tracking-normal">
            <span className="latin">SA Dairies &amp; Feeds</span> · {ADMIN_TEXT[lang].title}
          </h1>
          <AdminApp lang={lang} />
        </main>
      </div>
    </>
  );
}
