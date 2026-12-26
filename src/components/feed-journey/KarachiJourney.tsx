'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PublicLang } from '@/lib/site';
import { FeedJourneyHUD } from '../FeedJourneyHUD';
import { KarachiFeedCanvas } from '../KarachiFeedCanvas';
import { OrderFeedModal } from '../OrderFeedModal';
import {
  AtmosphereMode,
  JOURNEY_STEPS,
  Language,
  stepIndexToTimeline,
  timelineToStepIndex,
} from '@/scene/journeyLogic';

// Karachi 3D feed journey (made in Google AI Studio): five steps from the
// godown to your barra, five climate modes (noon, golden, monsoon, dust,
// night) and an English / Urdu switch. Loaded in the browser only (three.js).
// Keys: arrows = previous / next step, H = hide or show the controls.
// Phones: start and stay in the drone view while playing (no zooming into each
// step), so the whole site is visible on a small screen.
const isPhone = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

export default function KarachiJourney({ lang }: { lang: PublicLang }) {
  const [phone] = useState<boolean>(isPhone);
  const [timeline, setTimeline] = useState<number>(() => stepIndexToTimeline(0));
  // Paused until the visitor presses play.
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isOverview, setIsOverview] = useState<boolean>(phone);
  // Starts at night.
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('night');
  const [language, setLanguage] = useState<Language>(lang);
  // Controls start hidden: only play/stop and day/night show until opened.
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(true);
  const [orderOpen, setOrderOpen] = useState<boolean>(false);
  const [cameraRequestNonce, setCameraRequestNonce] = useState<number>(0);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const selectStep = useCallback((stepIndex: number) => {
    const safeIdx = Math.max(0, Math.min(JOURNEY_STEPS.length - 1, stepIndex));
    setIsOverview(false);
    setIsPlaying(false);
    setTimeline(stepIndexToTimeline(safeIdx));
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handlePrev = useCallback(() => {
    const current = timelineToStepIndex(timeline);
    selectStep((current - 1 + JOURNEY_STEPS.length) % JOURNEY_STEPS.length);
  }, [timeline, selectStep]);

  const handleNext = useCallback(() => {
    const current = timelineToStepIndex(timeline);
    selectStep((current + 1) % JOURNEY_STEPS.length);
  }, [timeline, selectStep]);

  const handleScrub = useCallback((nextT: number) => {
    setIsPlaying(false);
    setIsOverview(false);
    setTimeline(nextT);
  }, []);

  const handleTogglePlay = useCallback(() => {
    // On phones, playing always runs from the drone view.
    if (!isPlaying && phone && !isOverview) {
      setIsOverview(true);
      setCameraRequestNonce((n) => n + 1);
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, isOverview, phone]);

  const handleDroneView = useCallback(() => {
    setIsOverview(true);
    setCameraRequestNonce((n) => n + 1);
  }, []);

  const handleToggleOverview = useCallback(() => {
    setIsOverview((prev) => !prev);
    setCameraRequestNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        orderOpen ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') setDockCollapsed((c) => !c);
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, orderOpen]);

  const currentStep = timelineToStepIndex(timeline);

  return (
    <div
      id="top"
      data-step={currentStep + 1}
      data-atmosphere={atmosphere}
      data-overview={isOverview ? 'true' : 'false'}
      className="relative w-full h-full overflow-hidden bg-[#181614]"
    >
      <div className="w-full h-full">
        {webglFailed ? (
          <div className="w-full h-full flex items-center justify-center p-6 text-center bg-[#231f1b] text-stone-200">
            <div className="max-w-md space-y-3">
              <h1 className="font-display text-xl font-bold text-white">SA Dairies &amp; Feeds · Karachi 3D Journey</h1>
              <p className="text-sm text-stone-300">
                {language === "ar" ? "العرض ثلاثي الأبعاد غير متاح. استخدم الأزرار لمتابعة مراحل تصنيع العلف." : language === 'ur'
                  ? 'اس براؤزر میں 3D نہیں چل سکا۔ نیچے کے بٹنوں سے ہر مرحلہ دیکھیں۔'
                  : '3D graphics are not available in this browser. Use the step controls below to see each stage of the feed journey.'}
              </p>
            </div>
          </div>
        ) : (
          <KarachiFeedCanvas
            timeline={timeline}
            isPlaying={isPlaying}
            isOverview={isOverview}
            atmosphere={atmosphere}
            language={language}
            cameraRequestNonce={cameraRequestNonce}
            onTimelineAdvance={setTimeline}
            onSelectStep={selectStep}
            onWebGlFallback={setWebglFailed}
          />
        )}
      </div>

      <FeedJourneyHUD
        timeline={timeline}
        isPlaying={isPlaying}
        isOverview={isOverview}
        atmosphere={atmosphere}
        language={language}
        dockCollapsed={dockCollapsed}
        onSelectStep={selectStep}
        onPrevStep={handlePrev}
        onNextStep={handleNext}
        onTogglePlay={handleTogglePlay}
        onScrub={handleScrub}
        onToggleOverview={handleToggleOverview}
        onSelectAtmosphere={setAtmosphere}
        onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'ur' : l === 'ur' ? 'ar' : 'en'))}
        onToggleDock={() => setDockCollapsed((c) => !c)}
        onOpenOrder={() => setOrderOpen(true)}
        homeHref={`/${lang}`}
        onDroneView={handleDroneView}
      />

      <OrderFeedModal open={orderOpen} language={language} onClose={() => setOrderOpen(false)} />
    </div>
  );
}
