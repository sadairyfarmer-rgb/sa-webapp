import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { JOURNEY_TEXT } from "@/lib/feed-journey-text";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { FeedJourney } from "@/components/feed-journey/FeedJourney";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { title: JOURNEY_TEXT[lang].title, description: JOURNEY_TEXT[lang].lead };
}

// Feed journey: how SA Pala is made, as a 3D village scene (no recipe shown).
export default async function FeedJourneyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="bg-cc-cream">
      <SiteHeader lang={lang} path="/feed-journey" />
      <main>
        <FeedJourney lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
