import { useEffect } from 'react';
import {
  ArrowLeftRight,
  Cpu,
  FileSearch,
  Info,
  Layers,
  Pause,
  Play,
  Power,
  Radio,
  RotateCcw,
} from 'lucide-react';
import {
  getExhibitById,
  getExhibitsByWing,
  getExhibitYearLabel,
} from '../../data/exhibits';
import { DYSON_SATELLITES } from '../../data/dysonSwarm';
import type {
  BioConcreteStage,
  ExhibitId,
  GenAIPrompt,
  NanobotStage,
  NeuralIntent,
  PrintModel,
} from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';
import { StatusBadge } from '../hud/StatusBadge';
import { ExhibitSchematicsSVG } from './ExhibitSchematicsSVG';

const TAB_DISPLAY_NAMES: Record<ExhibitId, string> = {
  'generative-ai': 'Generative AI',
  'neural-chip': 'Neural Interface',
  'printing-3d': '3D Printing',
  'bio-concrete': 'Bio-Concrete',
  'quantum-computer': 'Quantum Core',
  'medical-nanobots': 'Medical Nanobots',
  'dyson-swarm': 'Dyson Swarm',
  'fusion-reactor': 'Fusion Tokamak',
};

export function Museum2DFallback() {
  const activeWing = useMuseumStore((s) => s.activeWing);
  const activeExhibitId = useMuseumStore((s) => s.activeExhibitId);
  const selectedComponentId = useMuseumStore((s) => s.selectedComponentId);
  const selectedSatelliteIndex = useMuseumStore((s) => s.selectedSatelliteIndex);
  const exhibitStates = useMuseumStore((s) => s.exhibitStates);
  const nanobotStage = useMuseumStore((s) => s.nanobotStage);
  const nanobotPlaying = useMuseumStore((s) => s.nanobotPlaying);
  const genAIPrompt = useMuseumStore((s) => s.genAIPrompt);
  const neuralIntent = useMuseumStore((s) => s.neuralIntent);
  const printModel = useMuseumStore((s) => s.printModel);
  const printProgress = useMuseumStore((s) => s.printProgress);
  const printPlaying = useMuseumStore((s) => s.printPlaying);
  const bioConcreteStage = useMuseumStore((s) => s.bioConcreteStage);
  const bioConcretePlaying = useMuseumStore((s) => s.bioConcretePlaying);
  const highContrast = useMuseumStore((s) => s.highContrast);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const webglSupported = useMuseumStore((s) => s.webglSupported);

  const setActiveWing = useMuseumStore((s) => s.setActiveWing);
  const focusExhibit = useMuseumStore((s) => s.focusExhibit);
  const compareAcrossMeridian = useMuseumStore((s) => s.compareAcrossMeridian);
  const selectComponent = useMuseumStore((s) => s.selectComponent);
  const selectSatellite = useMuseumStore((s) => s.selectSatellite);
  const toggleExhibitActivated = useMuseumStore((s) => s.toggleExhibitActivated);
  const toggleExhibitCutaway = useMuseumStore((s) => s.toggleExhibitCutaway);
  const setNanobotStage = useMuseumStore((s) => s.setNanobotStage);
  const setNanobotPlaying = useMuseumStore((s) => s.setNanobotPlaying);
  const replayNanobotSimulation = useMuseumStore((s) => s.replayNanobotSimulation);
  const triggerGenAIPrompt = useMuseumStore((s) => s.triggerGenAIPrompt);
  const triggerNeuralIntent = useMuseumStore((s) => s.triggerNeuralIntent);
  const setPrintModel = useMuseumStore((s) => s.setPrintModel);
  const setPrintProgress = useMuseumStore((s) => s.setPrintProgress);
  const setPrintPlaying = useMuseumStore((s) => s.setPrintPlaying);
  const resetPrint = useMuseumStore((s) => s.resetPrint);
  const setBioConcreteStage = useMuseumStore((s) => s.setBioConcreteStage);
  const setBioConcretePlaying = useMuseumStore((s) => s.setBioConcretePlaying);
  const resetBioConcrete = useMuseumStore((s) => s.resetBioConcrete);
  const openFactChecker = useMuseumStore((s) => s.openFactChecker);
  const announce = useMuseumStore((s) => s.announce);

  const wingExhibits = getExhibitsByWing(activeWing);
  const currentExhibit =
    getExhibitById(activeExhibitId) ?? wingExhibits[0];
  const counterpart = getExhibitById(currentExhibit.counterpartId);
  const runtimeState = exhibitStates[currentExhibit.id];
  const selectedComponent = currentExhibit.components.find(
    (c) => c.id === selectedComponentId,
  );
  const telemetry = runtimeState.activated
    ? currentExhibit.telemetry.active
    : currentExhibit.telemetry.idle;
  const lockedSatellite =
    selectedSatelliteIndex !== null
      ? DYSON_SATELLITES[selectedSatelliteIndex]
      : null;

  // Auto-advance Medical Nanobots 3-stage sim in 2D mode
  useEffect(() => {
    if (currentExhibit.id !== 'medical-nanobots' || !nanobotPlaying) return;
    if (nanobotStage >= 3) {
      const endTimer = window.setTimeout(() => setNanobotPlaying(false), 2000);
      return () => window.clearTimeout(endTimer);
    }
    const timer = window.setTimeout(() => {
      setNanobotStage((nanobotStage + 1) as NanobotStage);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [currentExhibit.id, nanobotPlaying, nanobotStage, setNanobotPlaying, setNanobotStage]);

  // Auto-advance 3D Printing progress in 2D mode
  useEffect(() => {
    if (currentExhibit.id !== 'printing-3d' || !printPlaying) return;
    const interval = window.setInterval(() => {
      const st = useMuseumStore.getState();
      if (!st.printPlaying) return;
      st.setPrintProgress(Math.min(1, st.printProgress + 0.04));
    }, 220);
    return () => window.clearInterval(interval);
  }, [currentExhibit.id, printPlaying]);

  // Auto-advance Self-Healing Bio-Concrete stages in 2D mode
  useEffect(() => {
    if (currentExhibit.id !== 'bio-concrete' || !bioConcretePlaying) return;
    if (bioConcreteStage >= 3) {
      const done = window.setTimeout(() => setBioConcretePlaying(false), 2200);
      return () => window.clearTimeout(done);
    }
    const timer = window.setTimeout(() => {
      setBioConcreteStage((bioConcreteStage + 1) as BioConcreteStage);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [currentExhibit.id, bioConcretePlaying, bioConcreteStage, setBioConcretePlaying, setBioConcreteStage]);

  return (
    <div className="min-h-full w-full px-4 pb-24 pt-20 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* 2D Mode Header, Wing Switcher & 4 Wing Exhibit Tabs */}
        <section className="museum-glass rounded-2xl p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[var(--accent-brass)]">
                Accessible 2D Interactive Catalogue {!webglSupported ? '· Auto WebGL Fallback' : ''}
              </p>
              <h1 className="mt-1 text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
                The 2026 Meridian — 40-Year Dual-Wing Technical Archives
              </h1>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Full feature parity across all 8 exhibits (2006–2026 West Wing &amp; 2026–2046 East Wing). Click any schematic part or compare across 2026.
              </p>
            </div>

            <div className="flex flex-col gap-2 lg:items-end">
              {/* Wing Selector */}
              <div
                role="group"
                aria-label="Select 2D Museum Wing"
                className="inline-flex w-fit rounded-xl border border-[var(--border-subtle)] bg-black/35 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveWing('past');
                    focusExhibit('generative-ai');
                  }}
                  aria-pressed={activeWing === 'past'}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeWing === 'past'
                      ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/45'
                      : 'text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  ← 2006–2026 Past (4)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveWing('future');
                    focusExhibit('quantum-computer');
                  }}
                  aria-pressed={activeWing === 'future'}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeWing === 'future'
                      ? 'bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/45'
                      : 'text-[var(--text-secondary)] hover:text-white'
                  }`}
                >
                  2026–2046 Future (4) →
                </button>
              </div>

              {/* 4 Exhibits in Current Wing */}
              <div
                role="tablist"
                aria-label="Select 2D Museum Exhibit"
                className="flex flex-wrap gap-1.5"
              >
                {wingExhibits.map((ex) => {
                  const selected = ex.id === currentExhibit.id;
                  return (
                    <button
                      key={ex.id}
                      role="tab"
                      type="button"
                      aria-selected={selected}
                      onClick={() => {
                        focusExhibit(ex.id);
                        announce(`Viewing 2D schematic for ${ex.title}, ${getExhibitYearLabel(ex)}.`);
                      }}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/18 text-white'
                          : 'border-[var(--border-subtle)] bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: ex.accentColor }}
                        aria-hidden="true"
                      />
                      <span className="font-mono-tech text-[var(--accent-brass)]">
                        {getExhibitYearLabel(ex)}
                      </span>
                      <span>{TAB_DISPLAY_NAMES[ex.id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Interactive Catalogue Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Interactive SVG Technical Schematic */}
          <section className="museum-glass flex flex-col rounded-2xl p-4 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-brass)]">
                  BAY {currentExhibit.bayCode} · {getExhibitYearLabel(currentExhibit)}
                </span>
                <StatusBadge status={currentExhibit.status} />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleExhibitActivated(currentExhibit.id)}
                  aria-pressed={runtimeState.activated}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    runtimeState.activated
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {runtimeState.activated ? 'Active' : currentExhibit.activateLabel}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleExhibitCutaway(currentExhibit.id)}
                  aria-pressed={runtimeState.cutaway}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    runtimeState.cutaway
                      ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                      : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {runtimeState.cutaway ? 'Close Cutaway' : currentExhibit.cutawayLabel}
                  </span>
                </button>
              </div>
            </div>

            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-subtle)]">
              <ExhibitSchematicsSVG
                exhibitId={currentExhibit.id}
                activated={runtimeState.activated}
                cutaway={runtimeState.cutaway}
                nanobotStage={nanobotStage}
                genAIPrompt={genAIPrompt}
                neuralIntent={neuralIntent}
                printModel={printModel}
                printProgress={printProgress}
                bioConcreteStage={bioConcreteStage}
                selectedComponentId={selectedComponentId}
                selectedSatelliteIndex={selectedSatelliteIndex}
                highContrast={highContrast}
                reducedMotion={reducedMotion}
                onSelectComponent={(compId) =>
                  selectComponent(selectedComponentId === compId ? null : compId)
                }
                onSelectSatellite={(idx) =>
                  selectSatellite(selectedSatelliteIndex === idx ? null : idx)
                }
              />
            </div>

            {/* Generative AI Prompt Bar (2D parity) */}
            {currentExhibit.id === 'generative-ai' && (
              <div className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
                <p className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.18em] text-amber-300">
                  Prompt-to-Form Synthesis
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['dome', 'wave', 'lattice'] as GenAIPrompt[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => triggerGenAIPrompt(p)}
                      aria-pressed={genAIPrompt === p}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-medium ${
                        genAIPrompt === p
                          ? 'border-amber-400 bg-amber-500/25 text-white'
                          : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10'
                      }`}
                    >
                      {p === 'dome'
                        ? 'Architectural Dome'
                        : p === 'wave'
                          ? 'Harmonic Wave'
                          : 'Molecular Lattice'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Neural Chips Decode Intent Bar (2D parity) */}
            {currentExhibit.id === 'neural-chip' && (
              <div className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
                <p className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.18em] text-amber-300">
                  Decode Neural Intent
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['cursor', 'speech', 'grip'] as NeuralIntent[]).map((intent) => (
                    <button
                      key={intent}
                      type="button"
                      onClick={() => triggerNeuralIntent(intent)}
                      aria-pressed={neuralIntent === intent}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-medium ${
                        neuralIntent === intent
                          ? 'border-amber-400 bg-amber-500/25 text-white'
                          : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10'
                      }`}
                    >
                      {intent === 'cursor'
                        ? 'Move Cursor'
                        : intent === 'speech'
                          ? 'Synthesize Speech'
                          : 'Grip Reflex'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Modern 3D Printing Controls (2D parity) */}
            {currentExhibit.id === 'printing-3d' && (
              <div className="mt-3 space-y-2 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-amber-300">
                    Layer-by-Layer Extrusion ({Math.round(printProgress * 100)}%)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPrintPlaying(!printPlaying)}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-amber-400/45 bg-amber-500/20 px-2.5 py-1 text-[11px] font-medium text-amber-100"
                    >
                      {printPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      <span>{printPlaying ? 'Pause' : 'Print'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetPrint}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['vase', 'gear', 'cube'] as PrintModel[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPrintModel(m)}
                      aria-pressed={printModel === m}
                      className={`cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium ${
                        printModel === m
                          ? 'border-amber-400 bg-amber-500/25 text-white'
                          : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)]'
                      }`}
                    >
                      {m === 'vase' ? 'Twisted Vase' : m === 'gear' ? 'Precision Gear' : 'Lattice Cube'}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  aria-label="Layer Progress"
                  value={Math.round(printProgress * 100)}
                  onChange={(e) => {
                    setPrintPlaying(false);
                    setPrintProgress(Number(e.target.value) / 100);
                  }}
                  className="h-1.5 w-full cursor-pointer accent-amber-400"
                />
              </div>
            )}

            {/* Self-Healing Bio-Concrete Controls (2D parity) */}
            {currentExhibit.id === 'bio-concrete' && (
              <div className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-amber-300">
                    3-Stage Crack &amp; Bio-Repair Simulation
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBioConcretePlaying(!bioConcretePlaying)}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-400/45 bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-100"
                    >
                      {bioConcretePlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      <span>{bioConcretePlaying ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetBioConcrete}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {([1, 2, 3] as BioConcreteStage[]).map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => {
                        setBioConcretePlaying(false);
                        setBioConcreteStage(stage);
                      }}
                      aria-pressed={bioConcreteStage === stage}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                        bioConcreteStage === stage
                          ? 'border-emerald-400 bg-emerald-500/25 text-white'
                          : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)]'
                      }`}
                    >
                      {stage === 1
                        ? '1 · Stress Crack'
                        : stage === 2
                          ? '2 · Rainwater'
                          : '3 · Calcification'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Medical Nanobots 3-Stage Simulation Bar (2D parity) */}
            {currentExhibit.id === 'medical-nanobots' && (
              <div className="mt-3 rounded-xl border border-teal-400/35 bg-teal-500/8 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-teal-300">
                    3-Stage Cellular Repair Simulation
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNanobotPlaying(!nanobotPlaying)}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-teal-400/45 bg-teal-500/20 px-2.5 py-1 text-[11px] font-medium text-teal-100 hover:bg-teal-500/30"
                    >
                      {nanobotPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      <span>{nanobotPlaying ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={replayNanobotSimulation}
                      className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Replay</span>
                    </button>
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {([1, 2, 3] as NanobotStage[]).map((stage) => (
                    <button
                      key={stage}
                      type="button"
                      onClick={() => {
                        setNanobotPlaying(false);
                        setNanobotStage(stage);
                      }}
                      aria-pressed={nanobotStage === stage}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                        nanobotStage === stage
                          ? 'border-teal-400 bg-teal-500/25 text-white'
                          : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {stage === 1
                        ? 'Stage 1 · Navigate'
                        : stage === 2
                          ? 'Stage 2 · Repair'
                          : 'Stage 3 · Restored'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Dyson Swarm Satellite Selector Bar (2D parity) */}
            {currentExhibit.id === 'dyson-swarm' && (
              <div className="mt-3 rounded-xl border border-[var(--border-subtle)] bg-black/25 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tech flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-sky-300">
                    <Radio className="h-3 w-3" aria-hidden="true" />
                    Direct Satellite Beam Lock
                  </span>
                  {lockedSatellite && (
                    <button
                      type="button"
                      onClick={() => selectSatellite(null)}
                      className="cursor-pointer text-[11px] text-sky-300 hover:underline"
                    >
                      Release {lockedSatellite.code}
                    </button>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DYSON_SATELLITES.slice(0, 9).map((sat) => (
                    <button
                      key={sat.code}
                      type="button"
                      onClick={() =>
                        selectSatellite(
                          selectedSatelliteIndex === sat.index ? null : sat.index,
                        )
                      }
                      aria-pressed={selectedSatelliteIndex === sat.index}
                      className={`font-mono-tech cursor-pointer rounded-md border px-2 py-1 text-[10px] transition-colors ${
                        selectedSatelliteIndex === sat.index
                          ? 'border-sky-400 bg-sky-500/25 text-white'
                          : 'border-[var(--border-subtle)] bg-white/5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {sat.code} ({sat.shellId})
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Right: Curatorial Specs, Cross-Aisle Jump, Telemetry & Assemblies */}
          <section className="museum-glass flex flex-col justify-between space-y-4 rounded-2xl p-5 lg:col-span-5">
            <div className="space-y-4">
              {counterpart && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeExhibitId === null) focusExhibit(currentExhibit.id);
                    compareAcrossMeridian();
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--accent-brass)]/45 bg-gradient-to-r from-amber-500/12 via-white/[0.04] to-sky-500/12 px-3 py-2 text-left transition-colors hover:border-[var(--accent-brass)]"
                >
                  <div className="min-w-0">
                    <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-brass)]">
                      <ArrowLeftRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Compare Across 2026 ↔</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-white">
                      {counterpart.title} ({getExhibitYearLabel(counterpart)})
                    </span>
                  </div>
                </button>
              )}

              <div>
                <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                  {currentExhibit.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {currentExhibit.subtitle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {currentExhibit.summary}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-3">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)]">
                  <Info
                    className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                    aria-hidden="true"
                  />
                  <span>Scientific Honesty Assessment</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {currentExhibit.statusRationale}
                </p>
              </div>

              {/* Telemetry Table */}
              <div>
                <h3 className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  Live Telemetry
                </h3>
                <dl className="grid grid-cols-2 gap-2">
                  {telemetry.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-[var(--border-subtle)] bg-black/25 px-3 py-2"
                    >
                      <dt className="text-[10px] text-[var(--text-muted)]">
                        {item.label}
                      </dt>
                      <dd className="font-mono-tech mt-0.5 text-xs font-medium text-[var(--text-primary)]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Inspectable Assemblies */}
              <div>
                <h3 className="font-mono-tech mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  <Cpu className="h-3 w-3" aria-hidden="true" />
                  Inspectable Assemblies
                </h3>
                <div
                  className={`grid gap-2 ${
                    currentExhibit.components.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                  }`}
                >
                  {currentExhibit.components.map((comp) => {
                    const selected = selectedComponentId === comp.id;
                    return (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() =>
                          selectComponent(selected ? null : comp.id)
                        }
                        aria-pressed={selected}
                        className={`cursor-pointer rounded-xl border px-2.5 py-2 text-left text-xs transition-colors ${
                          selected
                            ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/18 text-white'
                            : 'border-[var(--border-subtle)] bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="block truncate font-medium">
                          {comp.shortLabel}
                        </span>
                        <span className="font-mono-tech block truncate text-[10px] text-[var(--text-muted)]">
                          {comp.metricValue}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {selectedComponent && (
                  <div className="mt-2.5 rounded-xl border border-[var(--accent-brass)]/45 bg-[var(--accent-brass)]/10 p-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="text-xs font-semibold text-white">
                        {selectedComponent.name}
                      </h4>
                      <span className="font-mono-tech text-[11px] text-[var(--accent-brass)]">
                        {selectedComponent.metricValue}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[var(--accent-brass)]">
                      {selectedComponent.role}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {selectedComponent.engineeringDetail}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => openFactChecker(currentExhibit.sampleFactClaim)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white/5 px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-white/12"
            >
              <FileSearch
                className="h-4 w-4 text-[var(--accent-brass)]"
                aria-hidden="true"
              />
              <span>Verify a claim about this exhibit</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
