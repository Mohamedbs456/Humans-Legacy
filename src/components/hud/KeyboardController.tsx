import { useEffect, useRef } from 'react';
import { EXHIBITS, getExhibitsByWing, getExhibitYearLabel } from '../../data/exhibits';
import { useMuseumStore } from '../../store/useMuseumStore';

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === 'input' ||
    tag === 'textarea' ||
    tag === 'select' ||
    target.isContentEditable
  );
}

export function KeyboardController() {
  const konamiIndexRef = useRef(0);
  const announcement = useMuseumStore((s) => s.announcement);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const state = useMuseumStore.getState();

      // Always allow Escape to close modals or exit guided tour first
      if (e.key === 'Escape') {
        if (state.isFactCheckerOpen) {
          state.closeFactChecker();
          state.announce('Closed Archive Verification Terminal.');
          return;
        }
        if (state.isLegalModalOpen) {
          state.closeLegalModal();
          state.announce('Closed Privacy and Legal modal.');
          return;
        }
        if (state.tourStep !== null) {
          state.exitGuidedTour(false);
          state.announce('Exited Guided Tour.');
          return;
        }
        if (state.activeExhibitId !== null) {
          state.focusExhibit(null);
          state.announce('Returned to 2026 Meridian Overview.');
          return;
        }
      }

      // Never hijack typing inside text inputs or textareas
      if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      // Konami code detector (Défi #2 Easter egg)
      const normalizedKey = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (normalizedKey === KONAMI_SEQUENCE[konamiIndexRef.current]) {
        konamiIndexRef.current += 1;
        if (konamiIndexRef.current === KONAMI_SEQUENCE.length) {
          konamiIndexRef.current = 0;
          state.toggleRetroTheme1998();
          state.setMascotMinimized(false);
          state.setMascotSpeech(
            '1998 PHOSPHOR MODE ENGAGED! Welcome back to the CRT era, archivist.',
            'retro98',
            { force: true },
          );
          state.announce('Unlocked A.R.C.H.I.E. 1998 phosphor Easter egg mode.');
        }
      } else {
        konamiIndexRef.current = normalizedKey === KONAMI_SEQUENCE[0] ? 1 : 0;
      }

      // Ignore museum hotkeys while entrance overlay or a modal is open
      if (
        !state.hasEnteredMuseum ||
        state.isFactCheckerOpen ||
        state.isLegalModalOpen
      ) {
        return;
      }

      switch (e.key) {
        case '0': {
          state.exitGuidedTour(true);
          state.focusExhibit(null);
          state.announce('Returned to 2026 Meridian Overview.');
          break;
        }
        case '1':
        case '2':
        case '3':
        case '4': {
          const idx = Number(e.key) - 1;
          const wingList = getExhibitsByWing(state.activeWing);
          const target = wingList[idx];
          if (target) {
            state.exitGuidedTour(true);
            state.focusExhibit(target.id);
            state.announce(`Focused on ${target.title}, ${getExhibitYearLabel(target)}.`);
          }
          break;
        }
        case 'w':
        case 'W': {
          const nextWing = state.activeWing === 'past' ? 'future' : 'past';
          state.setActiveWing(nextWing);
          state.announce(
            nextWing === 'past'
              ? 'Switched to West Wing: 2006–2026 Past.'
              : 'Switched to East Wing: 2026–2046 Future.',
          );
          break;
        }
        case 'x':
        case 'X': {
          if (state.activeExhibitId) {
            state.compareAcrossMeridian();
          } else {
            state.setMascotSpeech(
              'No exhibit selected yet! Pick any bay (Keys 1–4 or click a pedestal) before jumping across the 2026 Meridian.',
              'alert',
            );
            state.announce('Select an exhibit first before comparing across 2026.');
          }
          break;
        }
        case 'ArrowRight':
        case 'ArrowLeft': {
          const currentIdx = EXHIBITS.findIndex(
            (ex) => ex.id === state.activeExhibitId,
          );
          const dir = e.key === 'ArrowRight' ? 1 : -1;
          const nextIdx =
            currentIdx === -1
              ? dir === 1
                ? 0
                : EXHIBITS.length - 1
              : (currentIdx + dir + EXHIBITS.length) % EXHIBITS.length;
          const next = EXHIBITS[nextIdx];
          state.focusExhibit(next.id);
          state.announce(`Focused on ${next.title}, ${next.year}.`);
          break;
        }
        case ' ': {
          if (state.activeExhibitId) {
            e.preventDefault();
            state.toggleExhibitActivated(state.activeExhibitId);
            const active =
              !state.exhibitStates[state.activeExhibitId].activated;
            state.announce(
              active ? 'Exhibit simulation activated.' : 'Exhibit set to standby.',
            );
          } else {
            e.preventDefault();
            state.setMascotSpeech(
              'Focus an exhibit first (Keys 1–4 or click a pedestal) to run its live simulation!',
              'alert',
            );
          }
          break;
        }
        case 'c':
        case 'C': {
          if (state.activeExhibitId) {
            state.toggleExhibitCutaway(state.activeExhibitId);
            const open = !state.exhibitStates[state.activeExhibitId].cutaway;
            state.announce(
              open ? 'Cutaway view opened.' : 'Cutaway view closed.',
            );
          } else {
            state.setMascotSpeech(
              'Focus an exhibit first (Keys 1–4 or click a pedestal) to open its cutaway view!',
              'alert',
            );
          }
          break;
        }
        case 'v':
        case 'V': {
          state.openFactChecker();
          state.announce('Opened Archive Verification Terminal.');
          break;
        }
        case 'm':
        case 'M': {
          state.toggleMascotMinimized();
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
      {announcement}
    </div>
  );
}
