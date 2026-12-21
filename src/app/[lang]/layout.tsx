import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Poppins, Noto_Nastaliq_Urdu } from "next/font/google";
import { DICT, LANGS, dirOf, isLang } from "@/lib/site";
import { getCatalog } from "@/lib/catalog";
import { DEFAULT_OG_IMAGE, SITE_URL, pageAlternates } from "@/lib/seo";
import { CatalogProvider } from "@/components/CatalogProvider";
import { MobileToolbar } from "@/components/MobileToolbar";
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
  const t = DICT[lang];
  const title = `SA Dairies & Feeds — ${t.hero.title}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: "%s · SA Dairies & Feeds",
    },
    description: t.hero.lead,
    keywords:
      lang === "ur"
        ? [
            "ایس اے ڈیریز اینڈ فیڈز",
            "ڈیری فیڈ کراچی",
            "ونڈا",
            "کاؤ میٹ",
            "فیٹی فیٹ",
            "دودھ بڑھانے والی خوراک",
            "ڈیری فارمنگ پاکستان",
          ]
        : [
            "SA Dairies & Feeds",
            "dairy feed Karachi",
            "cattle feed Pakistan",
            "wanda",
            "cow mat",
            "fatty fat",
            "dairy farm feed balancer",
          ],
    alternates: pageAlternates(lang),
    openGraph: {
      type: "website",
      siteName: "SA Dairies & Feeds",
      title,
      description: t.hero.lead,
      url: `/${lang}`,
      locale: lang === "ur" ? "ur_PK" : "en_PK",
      alternateLocale: lang === "ur" ? ["en_PK"] : ["ur_PK"],
      images: [{ url: DEFAULT_OG_IMAGE, alt: "SA Dairies & Feeds" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: t.hero.lead,
      images: [DEFAULT_OG_IMAGE],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    },
    // Installable app (PWA): public/manifest.webmanifest, public/sw.js, public/icons.
    manifest: "/manifest.webmanifest",
    icons: { apple: "/icons/apple-touch-icon.png" },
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
      className={`${poppins.variable} ${nastaliq.variable}`}
    >
      <body className="min-h-dvh bg-paper pb-[calc(4.25rem+env(safe-area-inset-bottom))] antialiased lg:pb-0 print:pb-0">
        {catalog.settings.notice.on && catalog.settings.notice.text[lang] && (
          <p role="status" className="no-print whitespace-pre-line bg-orange px-4 py-2.5 text-center text-sm font-bold text-ink sm:text-base">
            {catalog.settings.notice.text[lang]}
          </p>
        )}
        <CatalogProvider value={catalog}>{children}</CatalogProvider>
        <MobileToolbar lang={lang} whatsapp={catalog.settings.whatsapp} />
      </body>
    </html>
  );
}
