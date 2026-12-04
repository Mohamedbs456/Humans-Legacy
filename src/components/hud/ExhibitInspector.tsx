import { useEffect, useRef } from 'react';
import {
  ArrowLeftRight,
  Brain,
  Cpu,
  Droplets,
  FileSearch,
  Info,
  Layers,
  Pause,
  Play,
  Power,
  Printer,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { getExhibitById, getExhibitYearLabel } from '../../data/exhibits';
import { DYSON_SATELLITES } from '../../data/dysonSwarm';
import type {
  BioConcreteStage,
  GenAIPrompt,
  NanobotStage,
  NeuralIntent,
  PrintModel,
} from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';
import { StatusBadge } from './StatusBadge';

const NANOBOT_STAGE_META: Record<
  NanobotStage,
  {
    short: string;
    title: string;
    detail: string;
    telemetry: Array<{ label: string; value: string }>;
  }
> = {
  1: {
    short: '1 · Navigate',
    title: 'Stage 1 — Injection & Navigation',
    detail:
      'Eight biodegradable micro-swimmers enter laminar blood flow alongside erythrocytes, scanning endothelial walls with optical biosensors.',
    telemetry: [
      { label: 'Active Stage', value: '1 · Navigation' },
      { label: 'Propulsion', value: '45 µm/s Laminar' },
      { label: 'Lesion Status', value: 'Inflamed (42%)' },
      { label: 'Biosensors', value: 'Scanning 0.4 nM' },
    ],
  },
  2: {
    short: '2 · Repair',
    title: 'Stage 2 — Target & Cellular Repair',
    detail:
      'Biosensors lock onto elevated cytokine markers; nanobots converge over the lesion and emit localized hydrogel scaffold repair pulses.',
    telemetry: [
      { label: 'Active Stage', value: '2 · Repair Lock' },
      { label: 'Targeting', value: '99.4% Locked' },
      { label: 'Lesion Status', value: 'Regenerating (76%)' },
      { label: 'Repair Pulses', value: 'Active Coherent' },
    ],
  },
  3: {
    short: '3 · Restored',
    title: 'Stage 3 — Tissue Restored',
    detail:
      'Endothelial barrier is sealed to healthy vascular tissue; repair emitters extinguish and nanobots power down into biodegradable clearance.',
    telemetry: [
      { label: 'Active Stage', value: '3 · Restored' },
      { label: 'Swarm Power', value: 'Powered Down' },
      { label: 'Lesion Status', value: 'Healthy (100%)' },
      { label: 'Clearance', value: 'Biodegradable OK' },
    ],
  },
};

const GENAI_PROMPT_META: Record<
  GenAIPrompt,
  {
    label: string;
    short: string;
    description: string;
    telemetry: Array<{ label: string; value: string }>;
  }
> = {
  dome: {
    label: 'Architectural Dome',
    short: 'Dome',
    description:
      'Self-attention weights align structural load paths into a faceted geodesic architectural cupola.',
    telemetry: [
      { label: 'Prompt Target', value: 'Architectural Dome' },
      { label: 'Attention Heads', value: '96 / 96 Converged' },
      { label: 'Latent Pass', value: '42 ms Inference' },
      { label: 'Mesh Topology', value: 'Geodesic Cupola' },
    ],
  },
  wave: {
    label: 'Harmonic Wave',
    short: 'Wave',
    description:
      'Continuous latent interpolation synthesizes five phase-locked standing acoustic wave contours.',
    telemetry: [
      { label: 'Prompt Target', value: 'Harmonic Wave' },
      { label: 'Attention Heads', value: '96 / 96 Converged' },
      { label: 'Phase Coherence', value: '0.994 Harmonic' },
      { label: 'Mesh Topology', value: 'Parametric Torus' },
    ],
  },
  lattice: {
    label: 'Molecular Lattice',
    short: 'Lattice',
    description:
      'Graph-attention priors generate a symmetrical diamond-cubic crystalline atomic scaffold.',
    telemetry: [
      { label: 'Prompt Target', value: 'Molecular Lattice' },
      { label: 'Attention Heads', value: '96 / 96 Converged' },
      { label: 'Bond Symmetry', value: 'Fd-3m Cubic' },
      { label: 'Mesh Topology', value: '11-Node Crystal' },
    ],
  },
};

const NEURAL_INTENT_META: Record<
  NeuralIntent,
  {
    label: string;
    short: string;
    decodedReadout: string;
    region: string;
    telemetry: Array<{ label: string; value: string }>;
  }
> = {
  cursor: {
    label: 'Move Cursor',
    short: 'Cursor',
    decodedReadout: 'CURSOR_VEC (Δx +42 px, Δy -18 px) · Confidence 98.6%',
    region: 'Dorsal Motor Cortex (M1)',
    telemetry: [
      { label: 'Decoded Intent', value: '2D Cursor Vector' },
      { label: 'Cortical Zone', value: 'Dorsal Motor M1' },
      { label: 'Spike Bitrate', value: '8.4 bps Stream' },
      { label: 'Link Latency', value: '14 ms Wireless' },
    ],
  },
  speech: {
    label: 'Synthesize Speech',
    short: 'Speech',
    decodedReadout: 'PHONEME_STREAM: "Welcome to the 2026 Meridian" · 62 wpm',
    region: 'Ventral Speech Cortex (Broca)',
    telemetry: [
      { label: 'Decoded Intent', value: 'Speech Phonemes' },
      { label: 'Cortical Zone', value: 'Ventral Broca' },
      { label: 'Speech Rate', value: '62 Words / Min' },
      { label: 'Link Latency', value: '18 ms Wireless' },
    ],
  },
  grip: {
    label: 'Grip Reflex',
    short: 'Grip',
    decodedReadout: 'ACTUATOR_GRASP: 18.4 N Precision Pinch · Closed-Loop OK',
    region: 'Premotor Hand-Knob Area',
    telemetry: [
      { label: 'Decoded Intent', value: 'Precision Grasp' },
      { label: 'Cortical Zone', value: 'Hand-Knob M1' },
      { label: 'Target Force', value: '18.4 Newtons' },
      { label: 'Link Latency', value: '11 ms Wireless' },
    ],
  },
};

const PRINT_MODEL_META: Record<PrintModel, { label: string; short: string }> = {
  vase: { label: 'Twisted Architectural Vase', short: 'Twisted Vase' },
  gear: { label: 'Precision Gear', short: 'Precision Gear' },
  cube: { label: 'Lattice Cube', short: 'Lattice Cube' },
};

const BIO_STAGE_META: Record<
  BioConcreteStage,
  {
    short: string;
    title: string;
    detail: string;
    telemetry: Array<{ label: string; value: string }>;
  }
> = {
  0: {
    short: 'Intact',
    title: 'Intact Concrete Specimen',
    detail:
      '48 MPa structural beam containing dormant alkaliphilic Bacillus spores and calcium lactate micro-capsules.',
    telemetry: [
      { label: 'Specimen State', value: 'Intact (Stage 0)' },
      { label: 'Crack Width', value: '0.00 mm Solid' },
      { label: 'Bacillus Spores', value: 'Dormant Viable' },
      { label: 'Calcite Seal', value: 'Not Required' },
    ],
  },
  1: {
    short: '1 · Crack',
    title: 'Stage 1 — Apply Structural Stress',
    detail:
      'Flexural load fractures the concrete matrix, splitting open a jagged fissure that exposes embedded micro-capsules.',
    telemetry: [
      { label: 'Specimen State', value: 'Fractured (Stage 1)' },
      { label: 'Crack Width', value: '0.65 mm Open' },
      { label: 'Bacillus Spores', value: 'Exposed in Wall' },
      { label: 'Calcite Seal', value: '0% Sealed' },
    ],
  },
  2: {
    short: '2 · Rainwater',
    title: 'Stage 2 — Introduce Rainwater',
    detail:
      'Rainwater trickles into the open crack, hydrating oxygen-exposed Bacillus capsules and triggering organic bio-metabolism.',
    telemetry: [
      { label: 'Specimen State', value: 'Hydrated (Stage 2)' },
      { label: 'Crack Width', value: '0.65 mm Wet' },
      { label: 'Bacillus Spores', value: 'Awakened Active' },
      { label: 'Calcite Seal', value: 'Nucleating CaCO₃' },
    ],
  },
  3: {
    short: '3 · Bio-Heal',
    title: 'Stage 3 — Limestone Calcification',
    detail:
      'Solid off-white calcium carbonate (limestone) crystals grow inward from both walls, sealing the concrete watertight again.',
    telemetry: [
      { label: 'Specimen State', value: 'Healed (Stage 3)' },
      { label: 'Crack Width', value: '0.00 mm Sealed' },
      { label: 'Bacillus Spores', value: 'Resting Dormant' },
      { label: 'Calcite Seal', value: '100% CaCO₃ Solid' },
    ],
  },
};

export function ExhibitInspector() {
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
  const isConsentBannerOpen = useMuseumStore((s) => s.isConsentBannerOpen);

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

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [activeExhibitId]);

  const exhibit = getExhibitById(activeExhibitId);
  if (!exhibit) return null;

  const counterpart = getExhibitById(exhibit.counterpartId);
  const runtimeState = exhibitStates[exhibit.id];
  const selectedComponent = exhibit.components.find(
    (c) => c.id === selectedComponentId,
  );

  // Live exhibit telemetry tailored to each interactive simulation
  const telemetry =
    exhibit.id === 'medical-nanobots'
      ? NANOBOT_STAGE_META[nanobotStage].telemetry
      : exhibit.id === 'generative-ai'
        ? GENAI_PROMPT_META[genAIPrompt].telemetry
        : exhibit.id === 'neural-chip'
          ? NEURAL_INTENT_META[neuralIntent].telemetry
          : exhibit.id === 'bio-concrete'
            ? BIO_STAGE_META[bioConcreteStage].telemetry
            : exhibit.id === 'printing-3d'
              ? [
                  {
                    label: 'Model',
                    value: PRINT_MODEL_META[printModel].short,
                  },
                  {
                    label: 'Layer Slice',
                    value: `${Math.round(printProgress * 28)} / 28 (${Math.round(printProgress * 100)}%)`,
                  },
                  { label: 'Hotend / Bed', value: '220 °C / 60 °C' },
                  {
                    label: 'Status',
                    value: printPlaying
                      ? 'Extruding Live'
                      : printProgress >= 0.99
                        ? 'Print Complete'
                        : 'Paused',
                  },
                ]
              : runtimeState.activated
                ? exhibit.telemetry.active
                : exhibit.telemetry.idle;

  const isPast = exhibit.wing === 'past';

  return (
    <aside
      aria-label={`${exhibit.title} Curatorial Inspector`}
      className={`museum-glass fixed inset-x-3 bottom-24 z-20 max-h-[46vh] flex-col overflow-hidden rounded-2xl shadow-2xl sm:inset-x-auto sm:right-4 sm:top-20 sm:bottom-24 sm:max-h-none sm:w-full sm:max-w-sm ${
        isConsentBannerOpen ? 'hidden sm:flex' : 'flex'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] p-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`font-mono-tech text-[11px] font-semibold tracking-[0.16em] ${
                isPast ? 'text-amber-300' : 'text-sky-300'
              }`}
            >
              BAY {exhibit.bayCode} · {getExhibitYearLabel(exhibit)}
            </span>
            <StatusBadge status={exhibit.status} compact />
          </div>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-[var(--text-primary)]">
            {exhibit.title}
          </h2>
          <p className="text-[11px] font-medium text-[var(--accent-brass)]/90">
            {isPast ? 'West Wing (2006–2026)' : 'East Wing (2026–2046)'} ·{' '}
            {exhibit.category}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            {exhibit.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            focusExhibit(null);
            announce('Closed exhibit inspector and returned to overview.');
          }}
          className="cursor-pointer rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Return to 2026 Meridian Overview"
          title="Return to Overview (Esc)"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
        {/* Cross-Aisle Comparison Jump across the 2026 Meridian */}
        {counterpart && (
          <button
            type="button"
            onClick={compareAcrossMeridian}
            title="Glide directly across the 2026 Meridian to its paired exhibit (Shortcut: X)"
            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--accent-brass)]/45 bg-gradient-to-r from-amber-500/12 via-white/[0.04] to-sky-500/12 px-3 py-2 text-left transition-colors hover:border-[var(--accent-brass)] hover:from-amber-500/20 hover:to-sky-500/20"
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
            <kbd className="font-mono-tech shrink-0 rounded bg-black/40 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
              X
            </kbd>
          </button>
        )}

        {/* ============ Exhibit-Specific Interactive Controls ============ */}
        {exhibit.id === 'generative-ai' ? (
          <div className="space-y-2.5 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Prompt-to-Form Synthesis
              </span>
              <span className="font-mono-tech text-[10px] text-amber-200/80">
                3D Morph
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['dome', 'wave', 'lattice'] as GenAIPrompt[]).map((promptId) => {
                const active = genAIPrompt === promptId;
                return (
                  <button
                    key={promptId}
                    type="button"
                    onClick={() => {
                      triggerGenAIPrompt(promptId);
                      announce(`Synthesizing ${GENAI_PROMPT_META[promptId].label}.`);
                    }}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500/25 text-white'
                        : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {GENAI_PROMPT_META[promptId].short}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-amber-200">
                &ldquo;{GENAI_PROMPT_META[genAIPrompt].label}&rdquo;:
              </strong>{' '}
              {GENAI_PROMPT_META[genAIPrompt].description}
            </p>

            <button
              type="button"
              onClick={() => toggleExhibitCutaway(exhibit.id)}
              aria-pressed={runtimeState.cutaway}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                runtimeState.cutaway
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {runtimeState.cutaway ? 'Collapse Neural Layers' : exhibit.cutawayLabel}
              </span>
            </button>
          </div>
        ) : exhibit.id === 'neural-chip' ? (
          <div className="space-y-2.5 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300">
                <Brain className="h-3 w-3" aria-hidden="true" />
                Decode Neural Intent
              </span>
              <span className="font-mono-tech text-[10px] text-amber-200/80">
                1,024 ch
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['cursor', 'speech', 'grip'] as NeuralIntent[]).map((intent) => {
                const active = neuralIntent === intent;
                return (
                  <button
                    key={intent}
                    type="button"
                    onClick={() => {
                      triggerNeuralIntent(intent);
                      announce(`Decoded neural intent: ${NEURAL_INTENT_META[intent].label}.`);
                    }}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-lg border px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500/25 text-white'
                        : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {NEURAL_INTENT_META[intent].short}
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg border border-amber-400/30 bg-black/45 px-2.5 py-2">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-amber-300">
                Live Decoded Output · {NEURAL_INTENT_META[neuralIntent].region}
              </p>
              <p className="font-mono-tech mt-1 text-[11px] text-emerald-200">
                {NEURAL_INTENT_META[neuralIntent].decodedReadout}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toggleExhibitCutaway(exhibit.id)}
              aria-pressed={runtimeState.cutaway}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                runtimeState.cutaway
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {runtimeState.cutaway ? 'Close Cortical Shell' : exhibit.cutawayLabel}
              </span>
            </button>
          </div>
        ) : exhibit.id === 'printing-3d' ? (
          <div className="space-y-2.5 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300">
                <Printer className="h-3 w-3" aria-hidden="true" />
                Live Layer Extrusion
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPrintPlaying(!printPlaying)}
                  aria-pressed={printPlaying}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    printPlaying
                      ? 'border-amber-400/60 bg-amber-500/25 text-amber-100'
                      : 'border-[var(--border-strong)] bg-white/8 text-white hover:bg-white/15'
                  }`}
                >
                  {printPlaying ? (
                    <>
                      <Pause className="h-3 w-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Print</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetPrint}
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-white/12 hover:text-white"
                  title="Reset build plate to 0%"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['vase', 'gear', 'cube'] as PrintModel[]).map((m) => {
                const active = printModel === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPrintModel(m)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-lg border px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-amber-400 bg-amber-500/25 text-white'
                        : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {PRINT_MODEL_META[m].short}
                  </button>
                );
              })}
            </div>

            {/* Interactive Layer Progress Slider (0%–100%) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <label
                  htmlFor="print-progress-slider"
                  className="text-[var(--text-secondary)]"
                >
                  Layer Progress
                </label>
                <span className="font-mono-tech font-medium text-amber-200">
                  {Math.round(printProgress * 100)}% ({Math.round(printProgress * 28)}/28)
                </span>
              </div>
              <input
                id="print-progress-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(printProgress * 100)}
                onChange={(e) => {
                  setPrintPlaying(false);
                  setPrintProgress(Number(e.target.value) / 100);
                }}
                className="h-1.5 w-full cursor-pointer accent-amber-400"
              />
            </div>

            <button
              type="button"
              onClick={() => toggleExhibitCutaway(exhibit.id)}
              aria-pressed={runtimeState.cutaway}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                runtimeState.cutaway
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {runtimeState.cutaway ? 'Close Enclosure Walls' : exhibit.cutawayLabel}
              </span>
            </button>
          </div>
        ) : exhibit.id === 'bio-concrete' ? (
          <div className="space-y-2.5 rounded-xl border border-amber-400/35 bg-amber-500/8 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-300">
                <Droplets className="h-3 w-3" aria-hidden="true" />
                Crack &amp; Bio-Repair Sim
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setBioConcretePlaying(!bioConcretePlaying)}
                  aria-pressed={bioConcretePlaying}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    bioConcretePlaying
                      ? 'border-emerald-400/60 bg-emerald-500/25 text-emerald-100'
                      : 'border-[var(--border-strong)] bg-white/8 text-white hover:bg-white/15'
                  }`}
                >
                  {bioConcretePlaying ? (
                    <>
                      <Pause className="h-3 w-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetBioConcrete}
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-white/12 hover:text-white"
                  title="Reset specimen to Intact"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as BioConcreteStage[]).map((stage) => {
                const active = bioConcreteStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => {
                      setBioConcretePlaying(false);
                      setBioConcreteStage(stage);
                    }}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-lg border px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/25 text-white'
                        : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {BIO_STAGE_META[stage].short}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-amber-200">
                {BIO_STAGE_META[bioConcreteStage].title}:
              </strong>{' '}
              {BIO_STAGE_META[bioConcreteStage].detail}
            </p>

            <button
              type="button"
              onClick={() => toggleExhibitCutaway(exhibit.id)}
              aria-pressed={runtimeState.cutaway}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                runtimeState.cutaway
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {runtimeState.cutaway ? 'Restore Outer Cladding' : exhibit.cutawayLabel}
              </span>
            </button>
          </div>
        ) : exhibit.id === 'medical-nanobots' ? (
          <div className="space-y-2.5 rounded-xl border border-teal-400/35 bg-teal-500/8 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-300">
                3-Stage Repair Simulation
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next = !nanobotPlaying;
                    setNanobotPlaying(next);
                    announce(
                      next
                        ? 'Playing 3-stage medical nanobot simulation.'
                        : 'Paused medical nanobot simulation.',
                    );
                  }}
                  aria-pressed={nanobotPlaying}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    nanobotPlaying
                      ? 'border-teal-400/60 bg-teal-500/25 text-teal-100'
                      : 'border-[var(--border-strong)] bg-white/8 text-white hover:bg-white/15'
                  }`}
                >
                  {nanobotPlaying ? (
                    <>
                      <Pause className="h-3 w-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    replayNanobotSimulation();
                    announce('Replaying nanobot repair simulation from Stage 1.');
                  }}
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-white/5 px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:bg-white/12 hover:text-white"
                  title="Replay from Stage 1"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as NanobotStage[]).map((stage) => {
                const active = nanobotStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => {
                      setNanobotPlaying(false);
                      setNanobotStage(stage);
                      announce(NANOBOT_STAGE_META[stage].title);
                    }}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-teal-400 bg-teal-500/25 text-white'
                        : 'border-[var(--border-subtle)] bg-black/30 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {NANOBOT_STAGE_META[stage].short}
                  </button>
                );
              })}
            </div>

            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-teal-200">
                {NANOBOT_STAGE_META[nanobotStage].title}:
              </strong>{' '}
              {NANOBOT_STAGE_META[nanobotStage].detail}
            </p>

            <button
              type="button"
              onClick={() => {
                toggleExhibitCutaway(exhibit.id);
                announce(
                  `Bio-containment chamber cutaway ${
                    !runtimeState.cutaway ? 'opened' : 'closed'
                  }.`,
                );
              }}
              aria-pressed={runtimeState.cutaway}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                runtimeState.cutaway
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {runtimeState.cutaway ? 'Close Bio-Chamber' : exhibit.cutawayLabel}
              </span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                toggleExhibitActivated(exhibit.id);
                announce(
                  `${exhibit.title} simulation ${
                    !runtimeState.activated ? 'activated' : 'set to standby'
                  }.`,
                );
              }}
              aria-pressed={runtimeState.activated}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                runtimeState.activated
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {runtimeState.activated ? 'Active' : exhibit.activateLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                toggleExhibitCutaway(exhibit.id);
                announce(
                  `${exhibit.title} cutaway view ${
                    !runtimeState.cutaway ? 'opened' : 'closed'
                  }.`,
                );
              }}
              aria-pressed={runtimeState.cutaway}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                runtimeState.cutaway
                  ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                  : 'border-[var(--border-strong)] bg-white/5 text-[var(--text-primary)] hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {runtimeState.cutaway ? 'Close Cutaway' : exhibit.cutawayLabel}
              </span>
            </button>
          </div>
        )}

        {/* Curatorial Overview & Scientific Honesty Rationale */}
        <div className="space-y-2">
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {exhibit.summary}
          </p>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-primary)]">
              <Info
                className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                aria-hidden="true"
              />
              <span>Scientific Honesty Assessment</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {exhibit.statusRationale}
            </p>
          </div>
        </div>

        {/* Live Telemetry */}
        <div>
          <h3 className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Live Exhibit Telemetry
          </h3>
          <dl className="grid grid-cols-2 gap-2">
            {telemetry.map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-[var(--border-subtle)] bg-black/25 px-2.5 py-2"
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

          {exhibit.id === 'dyson-swarm' &&
            selectedSatelliteIndex !== null &&
            DYSON_SATELLITES[selectedSatelliteIndex] && (
              <div className="mt-2 rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-sky-300">
                    Locked Node · {DYSON_SATELLITES[selectedSatelliteIndex].code} (Shell{' '}
                    {DYSON_SATELLITES[selectedSatelliteIndex].shellId})
                  </p>
                  <button
                    type="button"
                    onClick={() => selectSatellite(null)}
                    className="cursor-pointer text-[10px] text-sky-300 hover:underline"
                  >
                    Release
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Flux:{' '}
                  <span className="font-mono-tech text-white">
                    {DYSON_SATELLITES[selectedSatelliteIndex].fluxWm2.toLocaleString()} W/m²
                  </span>{' '}
                  ({DYSON_SATELLITES[selectedSatelliteIndex].au.toFixed(1)} AU) · Incl:{' '}
                  <span className="font-mono-tech text-white">
                    {DYSON_SATELLITES[selectedSatelliteIndex].inclinationDeg}°
                  </span>{' '}
                  · Beam:{' '}
                  <span className="font-mono-tech text-sky-300">
                    {DYSON_SATELLITES[selectedSatelliteIndex].beamEfficiencyPct}%
                  </span>
                </p>
              </div>
            )}
        </div>

        {/* Sub-Component Inspector */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-mono-tech flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              <Cpu className="h-3 w-3" aria-hidden="true" />
              Inspectable Assemblies
            </h3>
            {selectedComponent && (
              <button
                type="button"
                onClick={() => selectComponent(null)}
                className="cursor-pointer text-[11px] text-[var(--accent-brass)] hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          <div
            className={`grid gap-1.5 ${
              exhibit.components.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {exhibit.components.map((comp) => {
              const isSelected = selectedComponentId === comp.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => {
                    const next = isSelected ? null : comp.id;
                    selectComponent(next);
                    announce(
                      next
                        ? `Inspecting ${comp.name}.`
                        : 'Cleared component highlight.',
                    );
                  }}
                  aria-pressed={isSelected}
                  className={`cursor-pointer rounded-lg border px-2 py-2 text-left text-xs transition-colors ${
                    isSelected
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

          {!selectedComponent && (
            <p className="mt-2 text-[11px] text-[var(--text-muted)]">
              Select an assembly here, or click it directly on the 3D model.
            </p>
          )}

          {selectedComponent && (
            <div className="mt-2.5 rounded-xl border border-[var(--accent-brass)]/40 bg-[var(--accent-brass)]/10 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-xs font-semibold text-white">
                  {selectedComponent.name}
                </h4>
                <span className="font-mono-tech shrink-0 text-[11px] text-[var(--accent-brass)]">
                  {selectedComponent.metricValue}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-medium text-[var(--accent-brass)]">
                {selectedComponent.role}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                {selectedComponent.engineeringDetail}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer Action: Deep-link to Archive Verification Terminal */}
      <div className="border-t border-[var(--border-subtle)] p-3">
        <button
          type="button"
          onClick={() => openFactChecker(exhibit.sampleFactClaim)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-white/5 px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-white/12"
        >
          <FileSearch
            className="h-3.5 w-3.5 text-[var(--accent-brass)]"
            aria-hidden="true"
          />
          <span>Verify a claim about this exhibit</span>
        </button>
      </div>
    </aside>
  );
}
