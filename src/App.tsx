import { useEffect, useState } from 'react';
import { getExhibitById } from './data/exhibits';
import { useMuseumStore } from './store/useMuseumStore';
import { MuseumCanvas } from './components/scene/MuseumCanvas';
import { RotundaScene } from './components/scene/RotundaScene';
import {
  OVERVIEW_CAMERA_POS,
  OVERVIEW_CAMERA_TARGET,
} from './components/scene/CameraRig';
import { TopBar } from './components/hud/TopBar';
import { ExhibitDock } from './components/hud/ExhibitDock';
import { ExhibitInspector } from './components/hud/ExhibitInspector';
import { AccessibilityPopover } from './components/hud/AccessibilityPopover';
import { FooterBar } from './components/hud/FooterBar';
import { KeyboardController } from './components/hud/KeyboardController';
import { GuidedTourBanner } from './components/hud/GuidedTourBanner';
import { MuseumEntranceOverlay } from './components/hud/MuseumEntranceOverlay';
import { Museum2DFallback } from './components/fallback/Museum2DFallback';
import { ArchiveTerminalModal } from './features/factcheck/ArchiveTerminalModal';
import { MascotWidget } from './features/mascot/MascotWidget';
import { ConsentBanner } from './features/compliance/ConsentBanner';
import { LegalModal } from './features/compliance/LegalModal';

export function App() {
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);

  const activeExhibitId = useMuseumStore((s) => s.activeExhibitId);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const highContrast = useMuseumStore((s) => s.highContrast);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);

  const activeExhibit = getExhibitById(activeExhibitId);
  const cameraPos = activeExhibit?.cameraPosition ?? OVERVIEW_CAMERA_POS;
  const cameraTarget = activeExhibit?.cameraTarget ?? OVERVIEW_CAMERA_TARGET;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.highContrast = String(highContrast);
    root.dataset.reducedMotion = String(reducedMotion);
    root.dataset.viewMode = viewMode;
  }, [highContrast, reducedMotion, viewMode]);

  return (
    <main className="relative h-full w-full bg-[var(--bg-shell)] text-[var(--text-primary)]">
      <KeyboardController />

      {viewMode === '3d' ? (
        <MuseumCanvas targetPosition={cameraPos} targetLookAt={cameraTarget}>
          <RotundaScene />
        </MuseumCanvas>
      ) : (
        <Museum2DFallback />
      )}

      {/* Museum HUD Shell */}
      <TopBar
        accessibilityOpen={accessibilityOpen}
        onToggleAccessibility={() => setAccessibilityOpen((v) => !v)}
      />
      <GuidedTourBanner />
      <AccessibilityPopover
        open={accessibilityOpen}
        onClose={() => setAccessibilityOpen(false)}
      />

      {viewMode === '3d' && <ExhibitInspector />}
      {viewMode === '3d' && <ExhibitDock />}
      <FooterBar />

      {/* Architectural Entrance / Loading Curtain */}
      <MuseumEntranceOverlay />

      {/* Défi #1: Archive Verification Terminal */}
      <ArchiveTerminalModal />

      {/* Défi #2: Retro Curator Mascot (A.R.C.H.I.E. 98) */}
      <MascotWidget />

      {/* Défi #3: Conforme by design (GDPR Consent & Legal Modal) */}
      <ConsentBanner />
      <LegalModal />
    </main>
  );
}

export default App;
