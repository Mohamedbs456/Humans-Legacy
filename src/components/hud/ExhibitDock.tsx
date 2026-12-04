import { Compass } from 'lucide-react';
import { getExhibitsByWing } from '../../data/exhibits';
import type { ExhibitId, ExhibitWing } from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';

const SHORT_DOCK_NAMES: Record<ExhibitId, string> = {
  'generative-ai': 'Generative AI',
  'neural-chip': 'Neural BCI',
  'printing-3d': '3D Printing',
  'bio-concrete': 'Bio-Concrete',
  'quantum-computer': 'Quantum Core',
  'medical-nanobots': 'Nanobots',
  'dyson-swarm': 'Dyson Swarm',
  'fusion-reactor': 'Fusion Core',
};

const COMPACT_MOBILE_YEAR: Record<ExhibitId, string> = {
  'generative-ai': '2022',
  'neural-chip': '2024',
  'printing-3d': '2015–25',
  'bio-concrete': '2015',
  'quantum-computer': '2040',
  'medical-nanobots': '2042',
  'dyson-swarm': '2046',
  'fusion-reactor': '2044',
};

export function ExhibitDock() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const activeExhibitId = useMuseumStore((s) => s.activeExhibitId);
  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const focusExhibit = useMuseumStore((s) => s.focusExhibit);
  const exitGuidedTour = useMuseumStore((s) => s.exitGuidedTour);
  const announce = useMuseumStore((s) => s.announce);

  const wingExhibits = getExhibitsByWing(activeWing);

  const switchWing = (wing: ExhibitWing) => {
    setActiveWing(wing);
    announce(
      wing === 'past'
        ? 'Switched exhibit dock to West Wing: 2006–2026 Past.'
        : 'Switched exhibit dock to East Wing: 2026–2046 Future.',
    );
  };

  return (
    <nav
      aria-label="Exhibition Hall Navigation"
      className="pointer-events-none fixed inset-x-0 bottom-10 z-20 flex justify-center px-2 sm:px-3"
    >
      <div className="museum-glass pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-2xl p-1 shadow-2xl sm:gap-1 sm:p-1.5">
        {/* Overview Reset */}
        <button
          type="button"
          onClick={() => {
            exitGuidedTour(true);
            focusExhibit(null);
            announce('Returned to 2026 Meridian Overview.');
          }}
          aria-pressed={activeExhibitId === null}
          title="2026 Meridian Overview (Key 0)"
          className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium transition-colors sm:gap-1.5 sm:px-2.5 sm:py-2 ${
            activeExhibitId === null
              ? 'bg-white/15 text-white'
              : 'text-[var(--text-secondary)] hover:bg-white/8 hover:text-white'
          }`}
        >
          <Compass className="h-3.5 w-3.5 text-[var(--accent-brass)]" aria-hidden="true" />
          <span className="hidden md:inline">Overview</span>
          <kbd className="font-mono-tech hidden rounded bg-white/8 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] lg:inline">
            0
          </kbd>
        </button>

        <div
          className="h-5 w-px shrink-0 bg-[var(--border-subtle)]"
          aria-hidden="true"
        />

        {/* Wing Toggle: 2006–2026 Past | 2026–2046 Future */}
        <div
          role="group"
          aria-label="Select Exhibition Wing"
          className="flex shrink-0 items-center rounded-xl border border-[var(--border-subtle)] bg-black/35 p-0.5"
        >
          <button
            type="button"
            onClick={() => switchWing('past')}
            aria-pressed={activeWing === 'past'}
            title="West Wing: The Last 20 Years (2006–2026) — Shortcut: W"
            className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors sm:px-2.5 sm:py-1.5 ${
              activeWing === 'past'
                ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/45'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            <span className="hidden lg:inline">2006–2026 Past</span>
            <span className="lg:hidden">Past</span>
          </button>
          <button
            type="button"
            onClick={() => switchWing('future')}
            aria-pressed={activeWing === 'future'}
            title="East Wing: The Next 20 Years (2026–2046) — Shortcut: W"
            className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors sm:px-2.5 sm:py-1.5 ${
              activeWing === 'future'
                ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/45'
                : 'text-[var(--text-secondary)] hover:text-white'
            }`}
          >
            <span className="hidden lg:inline">2026–2046 Future</span>
            <span className="lg:hidden">Future</span>
          </button>
        </div>

        <div
          className="h-5 w-px shrink-0 bg-[var(--border-subtle)]"
          aria-hidden="true"
        />

        {/* 4 Exhibits for the Currently Active Wing */}
        {wingExhibits.map((exhibit) => {
          const isActive = activeExhibitId === exhibit.id;
          return (
            <button
              key={exhibit.id}
              type="button"
              onClick={() => {
                exitGuidedTour(true);
                focusExhibit(exhibit.id);
                announce(`Focused on ${exhibit.title}, ${exhibit.yearLabel ?? exhibit.year}.`);
              }}
              aria-pressed={isActive}
              className={`flex shrink-0 cursor-pointer items-center gap-1 rounded-xl px-1.5 py-1.5 text-left text-xs transition-colors sm:gap-1.5 sm:px-2.5 sm:py-2 ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-[var(--text-secondary)] hover:bg-white/8 hover:text-white'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: exhibit.accentColor }}
                aria-hidden="true"
              />
              <span
                className={`font-mono-tech text-[10px] sm:text-[11px] ${
                  exhibit.wing === 'past' ? 'text-amber-300' : 'text-sky-300'
                }`}
              >
                {COMPACT_MOBILE_YEAR[exhibit.id]}
              </span>
              <span className="hidden font-medium sm:inline">
                {SHORT_DOCK_NAMES[exhibit.id]}
              </span>
              <kbd className="font-mono-tech hidden rounded bg-white/8 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)] xl:inline">
                {exhibit.index}
              </kbd>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
