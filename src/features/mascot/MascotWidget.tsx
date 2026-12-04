import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Minimize2,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import type { MascotIntrusion } from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';
import { ArchieAvatar } from './ArchieAvatar';
import {
  getTourSteps,
  IDLE_TIPS,
  INACTIVITY_TIMEOUT_MS,
  POKE_LINES,
} from './mascotDialogues';

const INTRUSION_OPTIONS: Array<{
  id: MascotIntrusion;
  label: string;
  title: string;
}> = [
  {
    id: 'active',
    label: 'Active',
    title: 'Active (Normal): full contextual commentary & 30s idle tips',
  },
  {
    id: 'discreet',
    label: 'Discreet',
    title: 'Discreet (Minimal): suppresses routine chatter; keeps alerts, pokes & tours',
  },
  {
    id: 'muted',
    label: 'Muted',
    title: 'Muted (Off): completely silent, compact header only',
  },
];

export function MascotWidget() {
  const minimized = useMuseumStore((s) => s.mascotMinimized);
  const intrusion = useMuseumStore((s) => s.mascotIntrusion);
  const mood = useMuseumStore((s) => s.mascotMood);
  const message = useMuseumStore((s) => s.mascotMessage);
  const tourMode = useMuseumStore((s) => s.tourMode);
  const tourStep = useMuseumStore((s) => s.tourStep);
  const retroTheme1998 = useMuseumStore((s) => s.retroTheme1998);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const activeExhibitId = useMuseumStore((s) => s.activeExhibitId);
  const hasEnteredMuseum = useMuseumStore((s) => s.hasEnteredMuseum);
  const isFactCheckerOpen = useMuseumStore((s) => s.isFactCheckerOpen);
  const isLegalModalOpen = useMuseumStore((s) => s.isLegalModalOpen);
  const isConsentBannerOpen = useMuseumStore((s) => s.isConsentBannerOpen);

  const toggleMascotMinimized = useMuseumStore((s) => s.toggleMascotMinimized);
  const setMascotIntrusion = useMuseumStore((s) => s.setMascotIntrusion);
  const setMascotSpeech = useMuseumStore((s) => s.setMascotSpeech);
  const startGuidedTour = useMuseumStore((s) => s.startGuidedTour);
  const goToTourStep = useMuseumStore((s) => s.goToTourStep);
  const exitGuidedTour = useMuseumStore((s) => s.exitGuidedTour);
  const incrementPokeCount = useMuseumStore((s) => s.incrementPokeCount);
  const announce = useMuseumStore((s) => s.announce);

  const idleTipIndexRef = useRef(0);
  const selfIdleUpdateRef = useRef(false);

  const handlePoke = () => {
    const count = incrementPokeCount();
    const match =
      [...POKE_LINES].reverse().find((item) => count >= item.threshold) ??
      POKE_LINES[0];
    setMascotSpeech(match.message, match.mood, { force: true });
    announce(match.message);
  };

  // In 3D mode dock below TopBar on the left (clear of ExhibitDock, ConsentBanner & Inspector).
  // In 2D scrolling catalogue mode dock unobtrusively bottom-right (opposite the bottom-left ConsentBanner on desktop).
  const positionClass =
    viewMode === '2d'
      ? isConsentBannerOpen
        ? 'bottom-56 right-3 sm:bottom-12 sm:right-4'
        : 'bottom-12 right-3 sm:right-4'
      : 'top-14 left-2.5 sm:top-20 sm:left-4';

  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false,
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // On narrow mobile screens while inspecting an exhibit in 3D or viewing the consent banner in 2D,
  // auto-compact Archie to a pill so the viewport stays unobstructed with zero overlap.
  const isMobileCompact =
    isMobileViewport &&
    ((viewMode === '3d' && activeExhibitId !== null) ||
      (viewMode === '2d' && isConsentBannerOpen));

  // 30-second inactivity prompt (Active mode only, when visible & idle outside modals/tours)
  useEffect(() => {
    const canPromptIdle =
      hasEnteredMuseum &&
      !minimized &&
      !isMobileCompact &&
      intrusion === 'active' &&
      tourStep === null &&
      !isFactCheckerOpen &&
      !isLegalModalOpen;

    if (!canPromptIdle) return;

    let timerId: number | null = null;

    const scheduleIdlePrompt = () => {
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        const st = useMuseumStore.getState();
        if (
          !st.hasEnteredMuseum ||
          st.mascotMinimized ||
          st.mascotIntrusion !== 'active' ||
          st.tourStep !== null ||
          st.isFactCheckerOpen ||
          st.isLegalModalOpen
        ) {
          return;
        }
        const pool =
          st.activeExhibitId === null ? IDLE_TIPS.overview : IDLE_TIPS.focused;
        const tip = pool[idleTipIndexRef.current % pool.length];
        idleTipIndexRef.current += 1;

        selfIdleUpdateRef.current = true;
        st.setMascotSpeech(tip, 'thinking');
        st.announce(`A.R.C.H.I.E. 98 tip: ${tip}`);
        selfIdleUpdateRef.current = false;
      }, INACTIVITY_TIMEOUT_MS);
    };

    const handleUserActivity = () => {
      scheduleIdlePrompt();
    };

    const unsubscribeStore = useMuseumStore.subscribe(() => {
      if (selfIdleUpdateRef.current) return;
      scheduleIdlePrompt();
    });

    window.addEventListener('pointerdown', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity, { passive: true });
    window.addEventListener('wheel', handleUserActivity, { passive: true });
    window.addEventListener('touchstart', handleUserActivity, { passive: true });

    scheduleIdlePrompt();

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      unsubscribeStore();
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
      window.removeEventListener('wheel', handleUserActivity);
      window.removeEventListener('touchstart', handleUserActivity);
    };
  }, [
    hasEnteredMuseum,
    minimized,
    isMobileCompact,
    intrusion,
    tourStep,
    isFactCheckerOpen,
    isLegalModalOpen,
  ]);

  if (minimized || isMobileCompact) {
    return (
      <div className={`fixed z-20 ${positionClass}`}>
        <button
          type="button"
          onClick={toggleMascotMinimized}
          className="museum-glass flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] shadow-lg transition-transform hover:scale-105"
          title="Restore A.R.C.H.I.E. 98 Curator Mascot (Shortcut: M)"
          aria-label="Restore A.R.C.H.I.E. 98 Curator Mascot"
        >
          <ArchieAvatar
            mood={intrusion === 'muted' ? 'idle' : mood}
            retroTheme1998={retroTheme1998}
            reducedMotion={reducedMotion}
            size={24}
          />
          <span className="font-mono-tech text-[11px] text-[var(--accent-brass)]">
            A.R.C.H.I.E. 98
            {intrusion !== 'active' && (
              <span className="ml-1 text-[9px] text-[var(--text-muted)]">
                · {intrusion === 'muted' ? 'Muted' : 'Discreet'}
              </span>
            )}
          </span>
        </button>
      </div>
    );
  }

  const tourSteps = getTourSteps(tourMode);
  const activeStep = tourStep !== null ? tourSteps[tourStep] : null;
  const isMuted = intrusion === 'muted';

  const statusTag = retroTheme1998
    ? 'CRT MODE'
    : isMuted
      ? 'MUTED'
      : intrusion === 'discreet'
        ? 'DISCREET'
        : 'CURATOR';

  return (
    <aside
      aria-label="A.R.C.H.I.E. 98 Retro Museum Curator"
      className={`fixed z-20 w-[calc(100vw-1.5rem)] max-w-[276px] ${positionClass}`}
    >
      <div
        className={`museum-glass rounded-2xl p-3 shadow-2xl ${
          retroTheme1998 ? 'border-emerald-400/60 bg-[#07150c]/92' : ''
        }`}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isMuted
                  ? 'bg-slate-500'
                  : retroTheme1998
                    ? 'bg-emerald-400'
                    : mood === 'alert'
                      ? 'bg-rose-400'
                      : 'bg-[var(--accent-brass)]'
              }`}
              aria-hidden="true"
            />
            <span
              className={`font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] ${
                isMuted
                  ? 'text-[var(--text-muted)]'
                  : retroTheme1998
                    ? 'text-emerald-300'
                    : 'text-[var(--accent-brass)]'
              }`}
            >
              A.R.C.H.I.E. 98 · {statusTag}
            </span>
          </div>

          <button
            type="button"
            onClick={toggleMascotMinimized}
            className="cursor-pointer rounded-md p-1 text-[var(--text-muted)] transition-colors hover:bg-white/10 hover:text-white"
            title="Minimize A.R.C.H.I.E. 98 (Shortcut: M)"
            aria-label="Minimize mascot"
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* 3-State Intrusion Level Toggle: Active | Discreet | Muted */}
        <div
          role="group"
          aria-label="A.R.C.H.I.E. 98 intrusion level"
          className="mb-2 grid grid-cols-3 gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-black/35 p-0.5"
        >
          {INTRUSION_OPTIONS.map((opt) => {
            const selected = intrusion === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMascotIntrusion(opt.id)}
                aria-pressed={selected}
                title={opt.title}
                className={`cursor-pointer rounded-md px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                  selected
                    ? opt.id === 'muted'
                      ? 'bg-white/15 text-white'
                      : 'bg-[var(--accent-brass)]/25 text-[var(--accent-brass)]'
                    : 'text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {isMuted ? (
          <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Silent mode · saved across reloads</span>
            </span>
            <span className="font-mono-tech text-[10px]">Key M</span>
          </div>
        ) : (
          <>
            {/* Avatar + Speech Bubble */}
            <div className="flex items-start gap-2.5">
              <button
                type="button"
                onClick={handlePoke}
                className="shrink-0 cursor-pointer rounded-xl p-0.5 transition-transform hover:scale-105 active:scale-95"
                title="Click A.R.C.H.I.E. 98 for curator tips (or poke 5× for a secret!)"
                aria-label="Interact with A.R.C.H.I.E. 98 avatar"
              >
                <ArchieAvatar
                  mood={mood}
                  retroTheme1998={retroTheme1998}
                  reducedMotion={reducedMotion}
                  size={54}
                />
              </button>

              <div className="min-w-0 flex-1">
                {activeStep && (
                  <p className="font-mono-tech mb-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--accent-brass)]">
                    Tour {tourStep! + 1}/{tourSteps.length} · {activeStep.title}
                  </p>
                )}
                <p
                  className={`text-xs leading-relaxed ${
                    retroTheme1998
                      ? 'font-mono-tech text-emerald-200'
                      : mood === 'alert'
                        ? 'text-rose-200'
                        : 'text-[var(--text-primary)]'
                  }`}
                >
                  {message}
                </p>
              </div>
            </div>

            {/* Guided Tour Action Row */}
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
              {tourStep === null ? (
                <>
                  <button
                    type="button"
                    onClick={() => startGuidedTour('full')}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--accent-brass)]/45 bg-[var(--accent-brass)]/15 px-2.5 py-1 text-[11px] font-medium text-[var(--accent-brass)] transition-colors hover:bg-[var(--accent-brass)]/25"
                  >
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    <span>40-Year Tour</span>
                  </button>
                  <span className="font-mono-tech flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    Key M
                  </span>
                </>
              ) : (
                <div className="flex w-full items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={tourStep === 0}
                      onClick={() => goToTourStep(tourStep - 1)}
                      className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                      <span>Prev</span>
                    </button>
                    {tourStep < tourSteps.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToTourStep(tourStep + 1)}
                        className="flex cursor-pointer items-center gap-0.5 rounded-lg border border-[var(--accent-brass)]/50 bg-[var(--accent-brass)]/18 px-2.5 py-1 text-[11px] font-medium text-[var(--accent-brass)] hover:bg-[var(--accent-brass)]/28"
                      >
                        <span>Next</span>
                        <ChevronRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => exitGuidedTour(false)}
                        className="cursor-pointer rounded-lg border border-emerald-400/45 bg-emerald-500/18 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/28"
                      >
                        Finish Tour
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => exitGuidedTour(false)}
                    className="cursor-pointer rounded-md p-1 text-[var(--text-muted)] hover:bg-white/10 hover:text-white"
                    aria-label="Exit guided tour"
                    title="Exit tour"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
