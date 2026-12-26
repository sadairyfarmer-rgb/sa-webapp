import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Poppins, Noto_Nastaliq_Urdu, Noto_Sans_Arabic } from "next/font/google";
import { LANGS, dirOf, isLang } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { DEFAULT_OG_IMAGE, SEO_TEXT, SITE_URL, pageAlternates } from "@/lib/seo";
import { CatalogProvider } from "@/components/CatalogProvider";
import { MobileToolbar } from "@/components/MobileToolbar";
import { AppNotify } from "@/components/AppNotify";
import "../globals.css";

// Poppins: the clean geometric sans of the 2026 redesign (CowCare / Milko look).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
  display: "swap",
});

const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-nastaliq",
  display: "swap",
});

const arabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const seo = SEO_TEXT[lang];
  const title = seo.homeTitle;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s · SA Dairies & Feeds",
    },
    description: seo.homeDesc,
    keywords: seo.keywords,
    alternates: pageAlternates(lang),
    openGraph: {
      type: "website",
      siteName: "SA Dairies & Feeds",
      title,
      description: seo.homeDesc,
      url: `/${lang}`,
      locale: lang === "ar" ? "ar_AR" : lang === "ur" ? "ur_PK" : "en_PK",
      alternateLocale: lang === "ar" ? ["ur_PK", "en_PK"] : [lang === "ur" ? "en_PK" : "ur_PK", "ar_AR"],
      images: [{ url: DEFAULT_OG_IMAGE, alt: "SA Dairies & Feeds" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: seo.homeDesc,
      images: [DEFAULT_OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    // Installable app (PWA): public/manifest.webmanifest, public/sw.js, public/icons.
    manifest: "/manifest.webmanifest",
    // Listed by hand (this replaces Next's automatic icon link), so the tab
    // icon must be named here too: src/app/icon.png and public/favicon.ico.
    icons: {
      icon: [
        { url: "/icon.png", type: "image/png", sizes: "96x96" },
        { url: "/favicon.ico", sizes: "48x48" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: { capable: true, title: "SA Dairies", statusBarStyle: "default" },
  };
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const catalog = await getCatalog();
  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={`${poppins.variable} ${nastaliq.variable} ${arabic.variable}`}
    >
      <body className="min-h-dvh bg-paper pb-[calc(4.25rem+env(safe-area-inset-bottom))] antialiased lg:pb-0 print:pb-0">
        {catalog.settings.notice.on && catalog.settings.notice.text[lang] && (
          <p role="status" className="no-print whitespace-pre-line bg-orange px-4 py-2.5 text-center text-sm font-bold text-ink sm:text-base">
            {catalog.settings.notice.text[lang]}
          </p>
        )}
        <CatalogProvider value={catalog}>{children}</CatalogProvider>
        <MobileToolbar lang={lang} whatsapp={catalog.settings.whatsapp} />
        {lang !== "ar" && <AppNotify lang={lang} />}
      </body>
    </html>
  );
}
