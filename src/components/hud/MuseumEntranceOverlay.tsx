import { useEffect, useState } from 'react';
import { ArrowRight, Compass, Layers, Loader2, ShieldCheck } from 'lucide-react';
import { useMuseumStore } from '../../store/useMuseumStore';

export function MuseumEntranceOverlay() {
  const hasEnteredMuseum = useMuseumStore((s) => s.hasEnteredMuseum);
  const sceneReady = useMuseumStore((s) => s.sceneReady);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const enterMuseum = useMuseumStore((s) => s.enterMuseum);
  const markSceneReady = useMuseumStore((s) => s.markSceneReady);

  const [mounted, setMounted] = useState(!hasEnteredMuseum);

  // Failsafe: never let the entrance button stall indefinitely in any external browser
  useEffect(() => {
    if (sceneReady) return;
    const failsafe = window.setTimeout(() => {
      markSceneReady();
    }, 1200);
    return () => window.clearTimeout(failsafe);
  }, [sceneReady, markSceneReady]);

  useEffect(() => {
    if (!hasEnteredMuseum) {
      setMounted(true);
      return;
    }
    if (reducedMotion) {
      setMounted(false);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), 520);
    return () => window.clearTimeout(timer);
  }, [hasEnteredMuseum, reducedMotion]);

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="entrance-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#090c12]/80 p-3 backdrop-blur-md transition-opacity duration-500 sm:p-4 ${
        hasEnteredMuseum ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="museum-glass relative max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-[var(--border-strong)] p-6 text-center shadow-2xl sm:p-9">
        {/* Top dual-wing hairline (warm brass -> cool ice-cyan) */}
        <div
          className="mx-auto mb-5 h-px w-36 bg-gradient-to-r from-amber-400 via-[#efe8d8] to-sky-400"
          aria-hidden="true"
        />

        <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-brass)]">
          20th Edition Nuit de l&apos;Info · 2006 — 2026 — 2046
        </p>

        <h1
          id="entrance-title"
          className="mt-2.5 text-2xl font-semibold tracking-tight text-white sm:text-4xl"
        >
          Humans Legacy
        </h1>

        <p className="mx-auto mt-2.5 max-w-lg text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
          Walk down <strong className="text-white">The 2026 Meridian</strong> inside a 40-year symmetrical pavilion — pairing four real breakthroughs of the{' '}
          <span className="text-amber-300">Last 20 Years (2006–2026)</span> directly across the aisle from four frontiers of the{' '}
          <span className="text-sky-300">Next 20 Years (2026–2046)</span>.
        </p>

        {/* Dual-Wing Preview Grid */}
        <div className="mt-5 grid gap-3 text-left sm:grid-cols-2">
          {/* West Wing */}
          <div className="rounded-2xl border border-amber-400/30 bg-amber-500/[0.06] p-3">
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300">
              ← West Wing · 2006–2026 Archive
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {[
                { year: '2022', title: 'Generative AI' },
                { year: '2024', title: 'Neural Interface' },
                { year: '2015–25', title: '3D Printing' },
                { year: '2015', title: 'Bio-Concrete' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-white/8 bg-black/35 px-2.5 py-1.5"
                >
                  <span className="font-mono-tech block text-[10px] text-amber-300">
                    {item.year}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-white">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* East Wing */}
          <div className="rounded-2xl border border-sky-400/30 bg-sky-500/[0.06] p-3">
            <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-300">
              East Wing · 2026–2046 Horizon →
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {[
                { year: '2040', title: 'Quantum Core' },
                { year: '2042', title: 'Medical Nanobots' },
                { year: '2046', title: 'Dyson Swarm' },
                { year: '2044', title: 'Fusion Tokamak' },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-white/8 bg-black/35 px-2.5 py-1.5"
                >
                  <span className="font-mono-tech block text-[10px] text-sky-300">
                    {item.year}
                  </span>
                  <span className="block truncate text-[11px] font-medium text-white">
                    {item.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            disabled={!sceneReady}
            onClick={() => enterMuseum({ startTour: false })}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--accent-brass)] bg-[var(--accent-brass)]/22 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-brass)]/32 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            {sceneReady ? (
              <>
                <span>Enter Exhibition</span>
                <ArrowRight className="h-4 w-4 text-[var(--accent-brass)]" aria-hidden="true" />
              </>
            ) : (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-brass)]" aria-hidden="true" />
                <span>Preparing 2026 Meridian…</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!sceneReady}
            onClick={() => enterMuseum({ startTour: true, tourMode: 'full' })}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white/8 px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-white/15 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            <Compass className="h-4 w-4 text-[var(--accent-brass)]" aria-hidden="true" />
            <span>Start 40-Year Tour</span>
          </button>
        </div>

        {/* Secondary Accessible 2D Entry & Privacy Assurance */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-4 text-[11px] text-[var(--text-muted)]">
          <button
            type="button"
            onClick={() => enterMuseum({ mode: '2d' })}
            className="flex cursor-pointer items-center gap-1.5 text-[var(--text-secondary)] transition-colors hover:text-white"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open 2D Accessible Catalogue</span>
          </button>
          <span className="flex items-center gap-1.5 text-emerald-300/90">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>100% Local · Zero Trackers</span>
          </span>
        </div>
      </div>
    </div>
  );
}
