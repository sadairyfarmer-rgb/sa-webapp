import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Poppins, Noto_Nastaliq_Urdu, Noto_Sans_Arabic } from "next/font/google";
import { LANGS, dirOf, isLang } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { DEFAULT_OG_IMAGE, SEO_TEXT, SITE_URL, ogBase, pageAlternates } from "@/lib/seo";
import { CatalogProvider } from "@/components/CatalogProvider";
import { MobileToolbar } from "@/components/MobileToolbar";
import { AppNotify } from "@/components/AppNotify";
import "../globals.css";

// Poppins: the clean geometric sans of the 2026 redesign (CowCare / Milko look).
// Speed: 4 weights only (500 and 900 fall back to 400 and 800).
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

// Speed: the Urdu font (about 234 KB) and the Arabic font (about 162 KB) are
// switched on only for their own language (see the <html> class below) and
// not preloaded everywhere, so English pages download neither.
const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  variable: "--font-nastaliq",
  display: "swap",
  preload: false,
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
      // Short suffix keeps most titles under the ~60–70 characters Google shows.
      template: "%s | SA Dairies",
    },
    description: seo.homeDesc,
    keywords: seo.keywords,
    alternates: pageAlternates(lang),
    // Site-wide share tags only. No title / description / url here: pages
    // inherit these, and a page without its own then shares with its own
    // <title> and description instead of the home page's (see ogFor in seo.ts).
    openGraph: ogBase(lang),
    twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE] },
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
      className={`${poppins.variable} ${lang === "ur" ? nastaliq.variable : ""} ${lang === "ar" ? arabic.variable : ""}`}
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
