'use client';

import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CloudRain,
  Compass,
  Moon,
  Pause,
  Play,
  Sun,
  Sunset,
  Wind,
} from 'lucide-react';
import {
  AtmosphereMode,
  CLIMATE_MODES,
  JOURNEY_STEPS,
  Language,
  timelineToStepIndex,
} from '../scene/journeyLogic';

export interface FeedJourneyHUDProps {
  timeline: number;
  isPlaying: boolean;
  isOverview: boolean;
  atmosphere: AtmosphereMode;
  language: Language;
  dockCollapsed: boolean;
  onSelectStep: (stepIndex: number) => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onTogglePlay: () => void;
  onScrub: (t: number) => void;
  onToggleOverview: () => void;
  onSelectAtmosphere: (mode: AtmosphereMode) => void;
  onToggleLanguage: () => void;
  onToggleDock: () => void;
  onOpenOrder: () => void;
  /** Where the logo goes (the site home); without it the logo returns to step 1. */
  homeHref?: string;
  /** Fly back to the drone view of the whole site. */
  onDroneView: () => void;
}

function ClimateIcon({ id, active }: { id: AtmosphereMode; active: boolean }) {
  const cls = active ? 'w-3.5 h-3.5 shrink-0' : 'w-3.5 h-3.5 shrink-0 opacity-80';
  switch (id) {
    case 'noon':
      return <Sun className={cls} aria-hidden="true" />;
    case 'golden':
      return <Sunset className={cls} aria-hidden="true" />;
    case 'monsoon':
      return <CloudRain className={cls} aria-hidden="true" />;
    case 'dust':
      return <Wind className={cls} aria-hidden="true" />;
    case 'night':
      return <Moon className={cls} aria-hidden="true" />;
  }
}

export function FeedJourneyHUD({
  timeline,
  isPlaying,
  isOverview,
  atmosphere,
  language,
  dockCollapsed,
  onSelectStep,
  onPrevStep,
  onNextStep,
  onTogglePlay,
  onScrub,
  onToggleOverview,
  onSelectAtmosphere,
  onToggleLanguage,
  onToggleDock,
  onOpenOrder,
  homeHref,
  onDroneView,
}: FeedJourneyHUDProps) {
  const activeIdx = timelineToStepIndex(timeline);
  const step = JOURNEY_STEPS[activeIdx];
  const copy = step[language];
  const isUr = language === 'ur';
  const activeClimate =
    CLIMATE_MODES.find((c) => c.id === atmosphere) ?? CLIMATE_MODES[0];

  return (
    <>
      {/* Top Bar: Strict 3-Zone Contract matching SA Dairies Website */}
      <header className="fixed top-0 inset-x-0 z-30 bg-[#faf8f5]/95 border-b border-[#e5dfd3]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Real SA Dairies & Feeds Logo */}
          <a
            href={homeHref ?? '#top'}
            onClick={(e) => {
              if (homeHref) return;
              e.preventDefault();
              onSelectStep(0);
            }}
            aria-label="SA Dairies & Feeds"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
          >
            <img
              src="/assets/aistudio/image_d0d1b40c.png"
              alt="SA Dairies & Feeds"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label={language === "ar" ? "مراحل تصنيع العلف" : isUr ? 'مراحل' : 'Feed journey stages'}
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#44403c]"
          >
            {JOURNEY_STEPS.map((item, idx) => {
              const active = !isOverview && activeIdx === idx;
              const label = item[language].landmark;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
                    isUr ? 'font-urdu' : ''
                  } ${
                    active
                      ? 'text-[#134e31] font-semibold border-[#ea580c]'
                      : 'border-transparent text-[#57534e] hover:text-[#1c1917] hover:border-[#d6cfc2]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onOpenOrder}
              className="px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-[#134e31] hover:bg-[#19643f] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ea580c]"
            >
              {language === "ar" ? "اطلب العلف" : isUr ? 'آرڈر بک کریں' : 'Order Feed'}
            </button>
          </div>
        </div>
      </header>

      {/* Drone view / reset, just below the logo */}
      <button
        type="button"
        onClick={onDroneView}
        aria-pressed={isOverview}
        className={`fixed top-[3.9rem] start-3 sm:start-6 z-30 h-8 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-md border cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
          isOverview ? 'bg-[#134e31] text-white border-[#134e31]' : 'bg-[#faf8f5]/95 text-[#1c1917] border-[#ddd6c8] hover:bg-white'
        }`}
      >
        <Compass className="w-3.5 h-3.5" aria-hidden="true" />
        <span className={isUr ? 'font-urdu' : ''}>{language === "ar" ? "منظر جوي" : isUr ? 'پورا منظر' : 'Drone view'}</span>
      </button>

      {/* Unified Collapsible Bottom Dock */}
      <div className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[min(940px,95vw)] flex flex-col items-center pointer-events-none">
        {dockCollapsed && (
          /* One tap flies to each place */
          <nav
            aria-label={language === "ar" ? "الأماكن" : isUr ? 'جگہیں' : 'Places'}
            dir={language !== 'en' ? 'rtl' : 'ltr'}
            className="pointer-events-auto mb-1.5 flex max-w-full items-center gap-1 overflow-x-auto rounded-full bg-[#faf8f5]/90 border border-[#ddd6c8] p-1 shadow-md [scrollbar-width:none]"
          >
            {JOURNEY_STEPS.map((item, idx) => {
              const active = !isOverview && activeIdx === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStep(idx)}
                  aria-pressed={active}
                  className={`h-7 px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
                    isUr ? 'font-urdu' : ''
                  } ${active ? 'bg-[#ea580c] text-white' : 'text-[#44403c] hover:bg-white'}`}
                >
                  {item[language].landmark}
                </button>
              );
            })}
          </nav>
        )}
        {dockCollapsed ? (
          /* Hidden controls: a small pill with only play/stop, day/night and "show controls" */
          <div
            dir={language !== 'en' ? 'rtl' : 'ltr'}
            className="pointer-events-auto flex items-center gap-1 rounded-full bg-[#faf8f5]/95 border border-[#ddd6c8] p-1 shadow-xl"
          >
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? (language === "ar" ? "إيقاف الرحلة" : isUr ? 'روکیں' : 'Pause journey') : language === "ar" ? "تشغيل الرحلة" : isUr ? 'چلائیں' : 'Play journey'}
              className="w-9 h-9 rounded-full bg-[#ea580c] hover:bg-[#d94d05] text-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
            >
              {isPlaying ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => onSelectAtmosphere(atmosphere === 'night' ? 'noon' : 'night')}
              aria-label={atmosphere === 'night' ? (language === "ar" ? "وضع النهار" : isUr ? 'دن' : 'Switch to day') : language === "ar" ? "وضع الليل" : isUr ? 'رات' : 'Switch to night'}
              className={`h-9 px-3 rounded-full text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
                atmosphere === 'night' ? 'bg-[#1e293b] text-amber-200' : 'bg-[#ede8de] text-[#1c1917]'
              }`}
            >
              {atmosphere === 'night' ? <Moon className="w-3.5 h-3.5" aria-hidden="true" /> : <Sun className="w-3.5 h-3.5" aria-hidden="true" />}
              <span className={isUr ? 'font-urdu' : ''}>
                {atmosphere === 'night' ? (language === "ar" ? "ليل" : isUr ? 'رات' : 'Night') : language === "ar" ? "نهار" : isUr ? 'دن' : 'Day'}
              </span>
            </button>
            <button
              type="button"
              onClick={onToggleDock}
              aria-expanded={false}
              aria-label={language === "ar" ? "إظهار التحكم" : isUr ? 'کنٹرولز دکھائیں' : 'Show controls'}
              className="w-9 h-9 rounded-full bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917] flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
            >
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onToggleDock}
            aria-expanded={true}
            className="pointer-events-auto mb-1 px-3 py-1 min-h-[30px] rounded-t-lg bg-[#faf8f5]/96 border border-b-0 border-[#ddd6c8] text-xs font-medium text-[#292524] hover:text-[#134e31] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
          >
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{language === "ar" ? "إخفاء التحكم" : isUr ? 'کنٹرولز چھپائیں' : 'Hide controls'}</span>
          </button>
        )}

        {!dockCollapsed && (
          <section
            aria-label={language === "ar" ? "التحكم بالرحلة" : isUr ? 'فیڈ سفر کنٹرولز' : 'Feed journey controls'}
            dir={language !== 'en' ? 'rtl' : 'ltr'}
            className="pointer-events-auto w-full bg-[#faf8f5]/96 border border-[#ddd6c8] rounded-xl px-2.5 py-2 sm:px-5 sm:py-4 shadow-2xl text-[#1c1917]"
          >
            {/* Step Progress Tabs */}
            <div
              role="tablist"
              aria-label={language === "ar" ? "مراحل الرحلة" : isUr ? 'سفر کے مراحل' : 'Journey steps'}
              className="grid grid-cols-5 gap-1.5 mb-1.5 sm:mb-3"
            >
              {JOURNEY_STEPS.map((item, idx) => {
                const selected = activeIdx === idx;
                const passed = activeIdx > idx;
                const tabTitle = isUr
                  ? `${item.ur.stepLabel}: ${item.ur.title}`
                  : `${item[language].stepLabel}: ${item[language].title}`;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-label={tabTitle}
                    onClick={() => onSelectStep(idx)}
                    className={`h-2 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
                      selected
                        ? 'bg-[#ea580c]'
                        : passed
                          ? 'bg-[#134e31]'
                          : 'bg-[#e5dfd3] hover:bg-[#d6cfc2]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Active Step Copy + Karachi Weather & Detail Strip */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-1.5 sm:mb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#c2410c] font-semibold">
                  <span className={isUr ? 'font-urdu' : ''}>{copy.stepLabel}</span>
                  <span aria-hidden="true" className="text-[#a8a29e]">
                    ·
                  </span>
                  <span className="text-[#57534e]">
                    {language === "ar" ? "بهينس كولوني، كراتشي" : isUr
                      ? 'پلاٹ 125، روڈ 7، بھینس کالونی کراچی'
                      : 'Bhains Colony, Karachi'}
                  </span>
                  <span aria-hidden="true" className="text-[#a8a29e] hidden sm:inline">
                    ·
                  </span>
                  <span className="text-[#134e31] hidden sm:inline">
                    {isUr ? activeClimate.weatherUr : activeClimate.weatherEn}
                  </span>
                </div>
                <h1
                  className={`mt-0.5 text-sm sm:text-xl font-bold text-[#1c1917] tracking-tight text-balance ${
                    isUr ? 'font-urdu' : 'font-display'
                  }`}
                >
                  {copy.title}
                </h1>
                <p
                  className={`hidden sm:block mt-1 text-sm text-[#57534e] leading-relaxed max-w-2xl ${
                    isUr ? 'font-urdu' : ''
                  }`}
                >
                  {copy.description}
                </p>
              </div>

              {/* Clean unboxed technical detail block + Step 4 real bori thumbnail */}
              <div className="hidden sm:flex items-center gap-3 shrink-0">
                {activeIdx === 3 && (
                  <img
                    src="/assets/aistudio/image_c9a6c5af.png"
                    alt="SA Dairy Feed 40 kg bori"
                    className="h-14 w-auto object-contain rounded border border-[#e5dfd3] bg-white p-0.5"
                  />
                )}
                <div className={isUr ? 'text-left' : 'text-right'}>
                  <div className="text-[11px] font-medium text-[#78716c]">
                    {copy.detailLabel}
                  </div>
                  <div className="text-xs font-semibold text-[#134e31] tabular-nums mt-0.5">
                    {copy.detailValue}
                  </div>
                </div>
              </div>
            </div>

            {/* Scrubber, Karachi Climates & Workspace Controls */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2.5 pt-1.5 sm:pt-2.5 border-t border-[#e5dfd3]">
              {/* Transport + Scrubber */}
              <div className="flex items-center gap-2 flex-1 min-w-[210px]">
                <button
                  type="button"
                  onClick={onPrevStep}
                  aria-label={language === "ar" ? "السابق" : isUr ? 'پچھلا مرحلہ' : 'Previous step'}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917] flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={
                    isPlaying
                      ? language === "ar" ? "إيقاف الرحلة" : isUr
                        ? 'روکیں'
                        : 'Pause journey'
                      : language === "ar" ? "تشغيل الرحلة" : isUr
                        ? 'چلائیں'
                        : 'Play journey'
                  }
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#ea580c] hover:bg-[#d94d05] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={timeline}
                  aria-label={
                    language === "ar" ? "شريط الرحلة" : isUr
                      ? 'سفر کی ٹائم لائن یا عمارت پر کلک کریں'
                      : 'Journey timeline scrubber'
                  }
                  onChange={(e) => onScrub(parseFloat(e.target.value))}
                  className="journey-scrubber flex-1 mx-1"
                />

                <button
                  type="button"
                  onClick={onNextStep}
                  aria-label={language === "ar" ? "التالي" : isUr ? 'اگلا مرحلہ' : 'Next step'}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917] flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* View, 5-Mode Karachi Climates & Bilingual Switcher */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onToggleOverview}
                  aria-pressed={isOverview}
                  className={`px-2 sm:px-3 py-1.5 sm:py-2 min-h-[32px] sm:min-h-[38px] rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
                    isOverview
                      ? 'bg-[#134e31] text-white'
                      : 'bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === "ar" ? "الرحلة كاملة" : isUr ? 'پورا منظر' : 'Whole journey'}</span>
                </button>

                {/* 5-Mode Karachi Real-Life Climate & Night Switcher */}
                <div
                  role="group"
                  aria-label={language === "ar" ? "مناخ كراتشي والوقت" : isUr ? 'کراچی موسم اور وقت' : 'Karachi climate and time of day'}
                  className="flex items-center bg-[#ede8de] rounded-lg p-0.5 gap-0.5"
                >
                  {CLIMATE_MODES.map((mode) => {
                    const active = atmosphere === mode.id;
                    const label = isUr ? mode.labelUr : mode.labelEn;
                    const shortLabel = isUr ? mode.shortUr : mode.shortEn;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => onSelectAtmosphere(mode.id)}
                        aria-pressed={active}
                        aria-label={label}
                        title={label}
                        className={`px-1.5 sm:px-2 py-1 sm:py-1.5 min-h-[28px] sm:min-h-[34px] rounded-md text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31] ${
                          active
                            ? mode.id === 'night'
                              ? 'bg-[#1e293b] text-amber-200 shadow-sm'
                              : 'bg-white text-[#134e31] shadow-sm'
                            : 'text-[#57534e] hover:text-[#1c1917] hover:bg-white/60'
                        }`}
                      >
                        <ClimateIcon id={mode.id} active={active} />
                        <span className={active ? 'inline' : 'hidden lg:inline'}>
                          {shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onToggleLanguage}
                  className="px-2 sm:px-3 py-1.5 sm:py-2 min-h-[32px] sm:min-h-[38px] rounded-lg bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#134e31]"
                >
                  {isUr ? 'العربية' : language === 'ar' ? 'English' : 'اردو'}
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
