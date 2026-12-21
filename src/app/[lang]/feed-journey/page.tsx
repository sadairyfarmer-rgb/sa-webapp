import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLang } from "@/lib/site";
import { pageAlternates } from "@/lib/seo";
import { JOURNEY_TEXT } from "@/lib/feed-journey-text";
import { KarachiJourneyLoader } from "@/components/feed-journey/KarachiJourneyLoader";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: JOURNEY_TEXT[lang].title,
    description: JOURNEY_TEXT[lang].lead,
    alternates: pageAlternates(lang, "/feed-journey"),
  };
}

// Feed journey: the Karachi 3D scene (Google AI Studio) on a full-screen page
// with its own header (logo back to home, steps, Order Feed) and step dock.
// No recipe is shown: only generic process text.
export default async function FeedJourneyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <main data-immersive className="h-[100dvh] w-full overflow-hidden">
      <KarachiJourneyLoader lang={lang} />
    </main>
  );
}
