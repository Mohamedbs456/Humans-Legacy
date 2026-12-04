import {
  Accessibility,
  Box,
  ChevronRight,
  Compass,
  Eye,
  FileSearch,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { getExhibitById, getExhibitYearLabel } from '../../data/exhibits';
import { useMuseumStore } from '../../store/useMuseumStore';

interface TopBarProps {
  onToggleAccessibility?: () => void;
  accessibilityOpen?: boolean;
}

export function TopBar({
  onToggleAccessibility,
  accessibilityOpen = false,
}: TopBarProps) {
  const activeExhibitId = useMuseumStore((s) => s.activeExhibitId);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const webglSupported = useMuseumStore((s) => s.webglSupported);
  const highContrast = useMuseumStore((s) => s.highContrast);
  const tourStep = useMuseumStore((s) => s.tourStep);

  const focusExhibit = useMuseumStore((s) => s.focusExhibit);
  const resetCamera = useMuseumStore((s) => s.resetCamera);
  const setViewMode = useMuseumStore((s) => s.setViewMode);
  const setHighContrast = useMuseumStore((s) => s.setHighContrast);
  const openFactChecker = useMuseumStore((s) => s.openFactChecker);
  const startGuidedTour = useMuseumStore((s) => s.startGuidedTour);
  const exitGuidedTour = useMuseumStore((s) => s.exitGuidedTour);
  const announce = useMuseumStore((s) => s.announce);

  const activeExhibit = getExhibitById(activeExhibitId);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 p-2.5 sm:p-4">
      {/* Left: Museum Wordmark & Breadcrumb */}
      <div className="museum-glass pointer-events-auto flex min-w-0 items-center gap-3 rounded-xl px-2.5 py-1.5 sm:px-3.5 sm:py-2">
        <button
          type="button"
          onClick={() => {
            focusExhibit(null);
            announce('Returned to 2026 Meridian Overview.');
          }}
          className="min-w-0 cursor-pointer text-left"
          aria-label="Humans Legacy — Return to 2026 Meridian Overview"
        >
          <span className="font-mono-tech block truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-brass)] sm:tracking-[0.26em]">
            Humans Legacy
          </span>
          <span className="hidden text-xs font-medium text-[var(--text-primary)] sm:block">
            2026 Meridian · Dual-Wing Hall
          </span>
        </button>

        {activeExhibit && (
          <div className="hidden items-center gap-2 border-l border-[var(--border-subtle)] pl-3 sm:flex">
            <ChevronRight
              className="h-3.5 w-3.5 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <div>
              <span className="font-mono-tech block text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                Bay {activeExhibit.bayCode} · {getExhibitYearLabel(activeExhibit)}
              </span>
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                {activeExhibit.title}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Right: Functional Museum Controls */}
      <nav
        aria-label="Museum tools"
        className="museum-glass pointer-events-auto flex shrink-0 items-center gap-0.5 rounded-xl p-1 sm:gap-1.5 sm:p-1.5"
      >
        <button
          type="button"
          onClick={() => {
            if (tourStep !== null) {
              exitGuidedTour(false);
            } else {
              startGuidedTour();
            }
          }}
          aria-pressed={tourStep !== null}
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors sm:px-2.5 ${
            tourStep !== null
              ? 'bg-[var(--accent-brass)]/25 text-[var(--accent-brass)]'
              : 'border border-[var(--accent-brass)]/35 bg-[var(--accent-brass)]/10 text-[var(--accent-brass)] hover:bg-[var(--accent-brass)]/20'
          }`}
          title="Start or exit cinematic Guided Tour"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">
            {tourStep !== null ? 'Exit Tour' : 'Guided Tour'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => openFactChecker('')}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-white/10 sm:px-2.5"
          title="Open Archive Verification Terminal — Info ou intox ? (Shortcut: V)"
        >
          <FileSearch
            className="h-3.5 w-3.5 text-[var(--accent-brass)]"
            aria-hidden="true"
          />
          <span className="hidden lg:inline">Info ou intox ?</span>
          <span className="hidden md:inline lg:hidden">Archive Verify</span>
          <span className="md:hidden">Verify</span>
        </button>

        <div
          className="h-4 w-px bg-[var(--border-subtle)]"
          aria-hidden="true"
        />

        {viewMode === '3d' && (
          <button
            type="button"
            onClick={() => {
              resetCamera();
              announce('Camera view recentered.');
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] sm:px-2.5"
            title="Recenter Camera"
            aria-label="Recenter camera view"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">Recenter</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            const next = viewMode === '3d' ? '2d' : '3d';
            setViewMode(next);
            announce(
              next === '2d'
                ? 'Switched to 2D Accessible Catalogue mode.'
                : 'Switched to 3D Dual-Wing Pavilion mode.',
            );
          }}
          disabled={!webglSupported && viewMode === '2d'}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50 sm:px-2.5"
          title={
            viewMode === '3d'
              ? 'Switch to 2D / Text Accessible View'
              : 'Switch to 3D Dual-Wing Pavilion View'
          }
        >
          {viewMode === '3d' ? (
            <>
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">2D Mode</span>
              <span className="sm:hidden">2D</span>
            </>
          ) : (
            <>
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">3D Mode</span>
              <span className="sm:hidden">3D</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            if (onToggleAccessibility) {
              onToggleAccessibility();
            } else {
              const next = !highContrast;
              setHighContrast(next);
              announce(
                next ? 'High-contrast mode enabled.' : 'High-contrast mode disabled.',
              );
            }
          }}
          aria-pressed={onToggleAccessibility ? undefined : highContrast}
          aria-expanded={onToggleAccessibility ? accessibilityOpen : undefined}
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors sm:px-2.5 ${
            highContrast || accessibilityOpen
              ? 'bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
              : 'text-[var(--text-secondary)] hover:bg-white/10 hover:text-[var(--text-primary)]'
          }`}
          title="Accessibility & Contrast Options"
        >
          {onToggleAccessibility ? (
            <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {onToggleAccessibility ? 'Access' : 'Contrast'}
          </span>
        </button>
      </nav>
    </header>
  );
}
