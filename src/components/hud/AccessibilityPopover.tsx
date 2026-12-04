import { useEffect, useRef } from 'react';
import {
  Box,
  Contrast,
  Cpu,
  Keyboard,
  Layers,
  PauseCircle,
  X,
} from 'lucide-react';
import { useMuseumStore } from '../../store/useMuseumStore';

interface AccessibilityPopoverProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { key: '1 – 4', desc: 'Focus Wing Bays 1–4' },
  { key: 'W', desc: 'Toggle Past / Future Wing' },
  { key: 'X', desc: 'Compare Across 2026 ↔' },
  { key: '0 / Esc', desc: 'Overview / Close modal' },
  { key: '← / →', desc: 'Cycle all 8 exhibits' },
  { key: 'Space', desc: 'Activate simulation' },
  { key: 'C', desc: 'Toggle cutaway view' },
  { key: 'V', desc: 'Archive Verification' },
  { key: 'M', desc: 'Toggle Mascot pill' },
];

export function AccessibilityPopover({
  open,
  onClose,
}: AccessibilityPopoverProps) {
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const highContrast = useMuseumStore((s) => s.highContrast);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const lowPowerMode = useMuseumStore((s) => s.lowPowerMode);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const webglSupported = useMuseumStore((s) => s.webglSupported);

  const setHighContrast = useMuseumStore((s) => s.setHighContrast);
  const setReducedMotion = useMuseumStore((s) => s.setReducedMotion);
  const setLowPowerMode = useMuseumStore((s) => s.setLowPowerMode);
  const setViewMode = useMuseumStore((s) => s.setViewMode);
  const announce = useMuseumStore((s) => s.announce);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Accessibility and Display Settings"
      className="museum-glass fixed right-2.5 top-14 z-30 w-[calc(100vw-1.25rem)] max-w-xs rounded-2xl p-4 shadow-2xl sm:right-4 sm:top-20"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <h2 className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-brass)]">
          Accessibility &amp; Display
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-md p-1 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
          aria-label="Close Accessibility panel"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 space-y-2.5">
        {/* High-Contrast Mode (WCAG AAA) */}
        <button
          type="button"
          role="switch"
          aria-checked={highContrast}
          onClick={() => {
            const next = !highContrast;
            setHighContrast(next);
            announce(
              next
                ? 'High-contrast WCAG AAA mode enabled.'
                : 'High-contrast mode disabled.',
            );
          }}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:bg-white/10"
        >
          <div className="flex items-start gap-2.5">
            <Contrast
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
              aria-hidden="true"
            />
            <div>
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                High-Contrast Mode
              </span>
              <span className="block text-[10px] text-[var(--text-muted)]">
                Pure black/white surfaces &amp; bold focus rings
              </span>
            </div>
          </div>
          <span
            className={`font-mono-tech shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              highContrast
                ? 'bg-[#ffd60a] text-black'
                : 'bg-white/10 text-[var(--text-secondary)]'
            }`}
          >
            {highContrast ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Reduced Motion */}
        <button
          type="button"
          role="switch"
          aria-checked={reducedMotion}
          onClick={() => {
            const next = !reducedMotion;
            setReducedMotion(next);
            announce(
              next
                ? 'Reduced motion enabled. 3D animations paused and camera snaps cleanly.'
                : 'Reduced motion disabled.',
            );
          }}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:bg-white/10"
        >
          <div className="flex items-start gap-2.5">
            <PauseCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
              aria-hidden="true"
            />
            <div>
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Reduced Motion
              </span>
              <span className="block text-[10px] text-[var(--text-muted)]">
                Pauses orbits/pulses &amp; disables camera glides
              </span>
            </div>
          </div>
          <span
            className={`font-mono-tech shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              reducedMotion
                ? 'bg-emerald-400/25 text-emerald-200'
                : 'bg-white/10 text-[var(--text-secondary)]'
            }`}
          >
            {reducedMotion ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* Low-Power / Disable Post-FX */}
        <button
          type="button"
          role="switch"
          aria-checked={lowPowerMode}
          onClick={() => {
            const next = !lowPowerMode;
            setLowPowerMode(next);
            announce(
              next
                ? 'Low-power mode enabled. Post-processing bloom and floor reflections disabled.'
                : 'Low-power mode disabled. Full architectural reflections and bloom restored.',
            );
          }}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:bg-white/10"
        >
          <div className="flex items-start gap-2.5">
            <Cpu
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
              aria-hidden="true"
            />
            <div>
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Low-Power Mode
              </span>
              <span className="block text-[10px] text-[var(--text-muted)]">
                Disables bloom, reflections &amp; extra passes
              </span>
            </div>
          </div>
          <span
            className={`font-mono-tech shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              lowPowerMode
                ? 'bg-emerald-400/25 text-emerald-200'
                : 'bg-white/10 text-[var(--text-secondary)]'
            }`}
          >
            {lowPowerMode ? 'ON' : 'OFF'}
          </span>
        </button>

        {/* 2D / 3D Rendering Mode */}
        <button
          type="button"
          role="switch"
          aria-checked={viewMode === '2d'}
          disabled={!webglSupported && viewMode === '2d'}
          onClick={() => {
            const next = viewMode === '3d' ? '2d' : '3d';
            setViewMode(next);
            announce(
              next === '2d'
                ? 'Switched to 2D Interactive SVG Catalogue mode.'
                : 'Switched to 3D Dual-Wing Pavilion mode.',
            );
          }}
          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex items-start gap-2.5">
            {viewMode === '2d' ? (
              <Box
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
                aria-hidden="true"
              />
            ) : (
              <Layers
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-brass)]"
                aria-hidden="true"
              />
            )}
            <div>
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                2D / Text-First Catalogue
              </span>
              <span className="block text-[10px] text-[var(--text-muted)]">
                {webglSupported
                  ? 'Low-power interactive SVG schematics'
                  : 'WebGL unavailable — locked to 2D fallback'}
              </span>
            </div>
          </div>
          <span
            className={`font-mono-tech shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              viewMode === '2d'
                ? 'bg-sky-400/25 text-sky-200'
                : 'bg-white/10 text-[var(--text-secondary)]'
            }`}
          >
            {viewMode === '2d' ? '2D' : '3D'}
          </span>
        </button>
      </div>

      {/* Keyboard Shortcuts Reference */}
      <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
        <p className="font-mono-tech mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
          <Keyboard className="h-3 w-3" aria-hidden="true" />
          Keyboard Navigation
        </p>
        <dl className="grid grid-cols-1 gap-1 text-[11px]">
          {SHORTCUTS.map((sc) => (
            <div key={sc.key} className="flex items-center justify-between gap-2">
              <dt className="text-[var(--text-secondary)]">{sc.desc}</dt>
              <dd className="font-mono-tech rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[var(--text-primary)]">
                {sc.key}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
