'use client';

import dynamic from 'next/dynamic';
import type { PublicLang } from '@/lib/site';

// three.js needs the browser (WebGL, window), so the scene is never rendered
// on the server. A plain dark screen shows while it loads.
const KarachiJourney = dynamic(() => import('./KarachiJourney'), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-[#181614] text-sm text-stone-300">Loading 3D journey…</div>
  ),
});

export function KarachiJourneyLoader({ lang }: { lang: PublicLang }) {
  return <KarachiJourney lang={lang} />;
}
