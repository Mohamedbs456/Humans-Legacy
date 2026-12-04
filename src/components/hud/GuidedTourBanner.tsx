import { useEffect, useState } from 'react';
import { ChevronRight, Pause, Play, X } from 'lucide-react';
import { getTourSteps } from '../../features/mascot/mascotDialogues';
import type { TourMode } from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';

const STEP_DURATION_MS = 6200;

export function GuidedTourBanner() {
  const tourMode = useMuseumStore((s) => s.tourMode);
  const tourStep = useMuseumStore((s) => s.tourStep);
  const tourAutoPlay = useMuseumStore((s) => s.tourAutoPlay);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const startGuidedTour = useMuseumStore((s) => s.startGuidedTour);
  const goToTourStep = useMuseumStore((s) => s.goToTourStep);
  const setTourAutoPlay = useMuseumStore((s) => s.setTourAutoPlay);
  const exitGuidedTour = useMuseumStore((s) => s.exitGuidedTour);

  const [progress, setProgress] = useState(0);
  const steps = getTourSteps(tourMode);

  useEffect(() => {
    setProgress(0);
    if (tourStep === null || !tourAutoPlay) return;

    const isLast = tourStep >= steps.length - 1;
    if (isLast) {
      setTourAutoPlay(false);
      return;
    }

    const start = performance.now();
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / STEP_DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= STEP_DURATION_MS) {
        window.clearInterval(interval);
        goToTourStep(tourStep + 1);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [tourStep, tourAutoPlay, steps.length, goToTourStep, setTourAutoPlay]);

  if (tourStep === null) return null;

  const current = steps[tourStep];
  if (!current) return null;
  const isLast = tourStep >= steps.length - 1;

  return (
    <div
      role="status"
      aria-label="Cinematic Guided Tour Controls"
      className="pointer-events-none fixed inset-x-0 top-14 z-30 flex justify-center px-3 sm:top-20"
    >
      <div className="museum-glass pointer-events-auto flex flex-col overflow-hidden rounded-2xl border-[var(--accent-brass)]/45 shadow-2xl">
        <div className="flex flex-wrap items-center gap-2.5 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full bg-[var(--accent-brass)] ${
                tourAutoPlay && !reducedMotion ? 'animate-pulse' : ''
              }`}
              aria-hidden="true"
            />
            <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-brass)]">
              Tour {tourStep + 1}/{steps.length}
            </span>
            <span className="hidden text-xs font-medium text-[var(--text-primary)] lg:inline">
              · {current.title}
            </span>
          </div>

          {/* Tour Track Mode Switcher: Full 40-Yr | Past Wing | Future Wing */}
          <div
            role="group"
            aria-label="Tour mode"
            className="hidden items-center rounded-lg border border-[var(--border-subtle)] bg-black/35 p-0.5 sm:flex"
          >
            {(
              [
                { id: 'full', label: '40-Yr' },
                { id: 'past', label: 'Past' },
                { id: 'future', label: 'Future' },
              ] as Array<{ id: TourMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => startGuidedTour(opt.id)}
                aria-pressed={tourMode === opt.id}
                className={`cursor-pointer rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                  tourMode === opt.id
                    ? 'bg-[var(--accent-brass)]/25 text-[var(--accent-brass)]'
                    : 'text-[var(--text-muted)] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 border-l border-[var(--border-subtle)] pl-2">
            {!isLast && (
              <button
                type="button"
                onClick={() => setTourAutoPlay(!tourAutoPlay)}
                className="flex cursor-pointer items-center gap-1 rounded-lg bg-white/8 px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:bg-white/15"
                title={tourAutoPlay ? 'Pause auto-glide' : 'Resume auto-glide'}
              >
                {tourAutoPlay ? (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="h-3 w-3" aria-hidden="true" />
                )}
                <span className="hidden md:inline">
                  {tourAutoPlay ? 'Pause' : 'Resume'}
                </span>
              </button>
            )}

            {!isLast ? (
              <button
                type="button"
                onClick={() => goToTourStep(tourStep + 1)}
                className="flex cursor-pointer items-center gap-0.5 rounded-lg bg-[var(--accent-brass)]/20 px-2 py-1 text-[11px] font-medium text-[var(--accent-brass)] hover:bg-[var(--accent-brass)]/30"
              >
                <span>Next</span>
                <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => exitGuidedTour(false)}
                className="cursor-pointer rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/30"
              >
                Finish
              </button>
            )}

            <button
              type="button"
              onClick={() => exitGuidedTour(false)}
              className="cursor-pointer rounded-lg p-1 text-[var(--text-muted)] hover:bg-white/10 hover:text-white"
              aria-label="Exit guided tour"
              title="Exit tour (drag anywhere or press Esc)"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Smooth Auto-Glide Progress Track */}
        <div className="h-0.5 w-full bg-white/10">
          <div
            className="h-full bg-[var(--accent-brass)] transition-[width] duration-100"
            style={{ width: `${tourAutoPlay ? progress : 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
