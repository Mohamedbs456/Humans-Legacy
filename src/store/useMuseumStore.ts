import { create } from 'zustand';
import type {
  BioConcreteStage,
  ConsentState,
  ExhibitId,
  ExhibitRuntimeState,
  ExhibitWing,
  GenAIPrompt,
  LegalTab,
  MascotIntrusion,
  MascotMood,
  NanobotStage,
  NeuralIntent,
  PrintModel,
  TourMode,
} from '../types/museum';
import {
  clearAllMuseumStorage,
  loadConsent,
  loadMascotUIState,
  loadUserPreferences,
  saveConsent,
  saveMascotUIState,
  saveUserPreferences,
} from '../utils/storage';
import { detectWebGLSupport } from '../utils/webgl';
import {
  ACTIVATE_LINES,
  CUTAWAY_LINES,
  EXHIBIT_FOCUS_LINES,
  getTourSteps,
} from '../features/mascot/mascotDialogues';
import { getExhibitById, getExhibitYearLabel } from '../data/exhibits';

export interface MuseumStoreState {
  /* --- Spatial & Exhibit Slice --- */
  activeWing: ExhibitWing;
  activeExhibitId: ExhibitId | null;
  selectedComponentId: string | null;
  selectedSatelliteIndex: number | null;
  cameraResetCounter: number;
  exhibitStates: Record<ExhibitId, ExhibitRuntimeState>;

  /* --- East Wing Special Simulation (Medical Nanobots) --- */
  nanobotStage: NanobotStage;
  nanobotPlaying: boolean;
  nanobotReplayCounter: number;

  /* --- West Wing Special Simulations (2006–2026) --- */
  genAIPrompt: GenAIPrompt;
  genAIPulseCounter: number;

  neuralIntent: NeuralIntent;
  neuralPulseCounter: number;

  printModel: PrintModel;
  printProgress: number; // 0..1
  printPlaying: boolean;

  bioConcreteStage: BioConcreteStage;
  bioConcretePlaying: boolean;

  /* --- Fact-Checker Slice (Défi #1) --- */
  isFactCheckerOpen: boolean;
  factCheckerPrefill: string;

  /* --- Mascot & Guided Tour Slice (Défi #2) --- */
  mascotMinimized: boolean;
  mascotIntrusion: MascotIntrusion;
  mascotMood: MascotMood;
  mascotMessage: string;
  tourMode: TourMode;
  tourStep: number | null;
  tourAutoPlay: boolean;
  retroTheme1998: boolean;
  pokeCount: number;

  /* --- Entrance & Accessibility Slice --- */
  hasEnteredMuseum: boolean;
  sceneReady: boolean;
  viewMode: '3d' | '2d';
  highContrast: boolean;
  reducedMotion: boolean;
  lowPowerMode: boolean;
  webglSupported: boolean;
  announcement: string;

  /* --- GDPR Consent & Legal Slice (Défi #3) --- */
  consent: ConsentState | null;
  isConsentBannerOpen: boolean;
  isLegalModalOpen: boolean;
  legalTab: LegalTab;

  /* --- Actions --- */
  setActiveWing: (wing: ExhibitWing) => void;
  focusExhibit: (id: ExhibitId | null) => void;
  compareAcrossMeridian: () => void;
  selectComponent: (componentId: string | null) => void;
  selectSatellite: (index: number | null) => void;
  toggleExhibitActivated: (id: ExhibitId) => void;
  toggleExhibitCutaway: (id: ExhibitId) => void;
  setNanobotStage: (stage: NanobotStage) => void;
  setNanobotPlaying: (playing: boolean) => void;
  replayNanobotSimulation: () => void;

  triggerGenAIPrompt: (prompt: GenAIPrompt) => void;
  triggerNeuralIntent: (intent: NeuralIntent) => void;
  setPrintModel: (model: PrintModel) => void;
  setPrintProgress: (progress: number) => void;
  setPrintPlaying: (playing: boolean) => void;
  resetPrint: () => void;
  setBioConcreteStage: (stage: BioConcreteStage) => void;
  setBioConcretePlaying: (playing: boolean) => void;
  resetBioConcrete: () => void;

  resetCamera: () => void;

  openFactChecker: (prefill?: string) => void;
  closeFactChecker: () => void;

  setMascotMinimized: (minimized: boolean) => void;
  toggleMascotMinimized: () => void;
  setMascotIntrusion: (level: MascotIntrusion) => void;
  setMascotSpeech: (
    message: string,
    mood?: MascotMood,
    options?: { force?: boolean },
  ) => void;
  setTourStep: (step: number | null) => void;
  startGuidedTour: (mode?: TourMode) => void;
  goToTourStep: (stepIndex: number) => void;
  setTourAutoPlay: (autoPlay: boolean) => void;
  exitGuidedTour: (silent?: boolean) => void;
  toggleRetroTheme1998: () => void;
  incrementPokeCount: () => number;

  enterMuseum: (options?: {
    startTour?: boolean;
    tourMode?: TourMode;
    mode?: '3d' | '2d';
  }) => void;
  markSceneReady: () => void;
  setViewMode: (mode: '3d' | '2d') => void;
  setHighContrast: (enabled: boolean) => void;
  setReducedMotion: (enabled: boolean) => void;
  setLowPowerMode: (enabled: boolean) => void;
  markWebGLUnavailable: () => void;
  announce: (message: string) => void;

  setConsentDecision: (preferencesAllowed: boolean) => void;
  openLegalModal: (tab?: LegalTab) => void;
  closeLegalModal: () => void;
  openConsentBanner: () => void;
  clearAllLocalData: () => void;
}

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const initialWebGL = detectWebGLSupport();
const initialConsent = loadConsent();
const initialMascotUI = loadMascotUIState();
const initialSavedPrefs = loadUserPreferences(initialConsent);
const initialViewMode: '3d' | '2d' = !initialWebGL
  ? '2d'
  : (initialSavedPrefs?.viewMode ?? '3d');

const defaultExhibitStates: Record<ExhibitId, ExhibitRuntimeState> = {
  'generative-ai': { activated: false, cutaway: false },
  'neural-chip': { activated: false, cutaway: false },
  'printing-3d': { activated: false, cutaway: false },
  'bio-concrete': { activated: false, cutaway: false },
  'quantum-computer': { activated: false, cutaway: false },
  'medical-nanobots': { activated: false, cutaway: false },
  'dyson-swarm': { activated: false, cutaway: false },
  'fusion-reactor': { activated: false, cutaway: false },
};

function persistPrefsIfConsented(state: MuseumStoreState): void {
  saveUserPreferences(
    {
      highContrast: state.highContrast,
      reducedMotion: state.reducedMotion,
      lowPowerMode: state.lowPowerMode,
      mascotMinimized: state.mascotMinimized,
      viewMode: state.viewMode,
    },
    state.consent,
  );
}

const GENAI_PROMPT_SPEECH: Record<GenAIPrompt, string> = {
  dome: 'Prompt synthesized: "Architectural Dome" — geodesic cupola projected into the apex hologram!',
  wave: 'Prompt synthesized: "Harmonic Wave" — standing parametric wave geometry converged!',
  lattice: 'Prompt synthesized: "Molecular Lattice" — diamond-cubic atomic scaffold synthesized!',
};

const NEURAL_INTENT_SPEECH: Record<NeuralIntent, string> = {
  cursor: 'Decoded cortical intent: "Move Cursor" — dorsal motor spikes translated to 2D vector (Δx +42, Δy -18)!',
  speech: 'Decoded cortical intent: "Synthesize Speech" — ventral motor cortex phonemes streamed at 62 wpm!',
  grip: 'Decoded cortical intent: "Grip Reflex" — premotor hand-knob synchronization commanding 18.4 N precision grasp!',
};

const BIO_STAGE_SPEECH: Record<BioConcreteStage, { msg: string; mood: MascotMood }> = {
  0: {
    msg: 'Specimen reset: Intact 48 MPa concrete matrix with dormant Bacillus micro-capsules embedded inside.',
    mood: 'idle',
  },
  1: {
    msg: 'Stage 1 — Structural Stress: A jagged fracture splits across the concrete, exposing dormant capsules along the fissure walls.',
    mood: 'alert',
  },
  2: {
    msg: 'Stage 2 — Rainwater Ingress: Moisture trickles into the crack, awakening the exposed Bacillus spores with an organic emerald bio-glow!',
    mood: 'thinking',
  },
  3: {
    msg: 'Stage 3 — Limestone Calcification: Solid CaCO₃ calcite crystals grow inward from both walls, sealing the concrete solid again!',
    mood: 'excited',
  },
};

export const useMuseumStore = create<MuseumStoreState>((set, get) => ({
  /* --- Initial State --- */
  activeWing: 'past',
  activeExhibitId: null,
  selectedComponentId: null,
  selectedSatelliteIndex: null,
  cameraResetCounter: 0,
  exhibitStates: defaultExhibitStates,

  nanobotStage: 1,
  nanobotPlaying: false,
  nanobotReplayCounter: 0,

  genAIPrompt: 'dome',
  genAIPulseCounter: 0,

  neuralIntent: 'cursor',
  neuralPulseCounter: 0,

  printModel: 'vase',
  printProgress: 0.45,
  printPlaying: false,

  bioConcreteStage: 0,
  bioConcretePlaying: false,

  isFactCheckerOpen: false,
  factCheckerPrefill: '',

  mascotMinimized:
    initialMascotUI?.minimized ?? initialSavedPrefs?.mascotMinimized ?? false,
  mascotIntrusion: initialMascotUI?.intrusion ?? 'active',
  mascotMood: 'idle',
  mascotMessage:
    'Welcome to the 2026 Meridian! Explore 2006–2026 on the West Wing, 2026–2046 on the East Wing, or launch my 40-Year Guided Tour.',
  tourMode: 'full',
  tourStep: null,
  tourAutoPlay: false,
  retroTheme1998: false,
  pokeCount: 0,

  hasEnteredMuseum: false,
  sceneReady: initialViewMode === '2d',
  viewMode: initialViewMode,
  highContrast: initialSavedPrefs?.highContrast ?? false,
  reducedMotion:
    initialSavedPrefs?.reducedMotion ?? getInitialReducedMotion(),
  lowPowerMode: initialSavedPrefs?.lowPowerMode ?? false,
  webglSupported: initialWebGL,
  announcement: '',

  consent: initialConsent,
  isConsentBannerOpen: initialConsent === null,
  isLegalModalOpen: false,
  legalTab: 'privacy',

  /* --- Spatial & Exhibit Actions --- */
  setActiveWing: (wing) =>
    set((state) => ({
      activeWing: wing,
      ...(state.tourStep === null &&
      state.activeExhibitId === null &&
      state.mascotIntrusion === 'active'
        ? {
            mascotMessage:
              wing === 'past'
                ? 'West Wing selected (2006–2026 Archive): four real-world breakthroughs from the past 20 years.'
                : 'East Wing selected (2026–2046 Horizon): four future frontiers across the 2026 Meridian.',
            mascotMood: 'idle' as const,
          }
        : {}),
    })),

  focusExhibit: (id) =>
    set((state) => {
      const targetEx = getExhibitById(id);
      const shouldReact =
        state.tourStep === null && state.mascotIntrusion === 'active';
      const reaction = id
        ? EXHIBIT_FOCUS_LINES[id]
        : {
            message:
              'Back on the 2026 Meridian Overview! Toggle Past / Future wings below or click any pedestal across either aisle.',
            mood: 'idle' as const,
          };
      return {
        activeExhibitId: id,
        ...(targetEx ? { activeWing: targetEx.wing } : {}),
        selectedComponentId: null,
        selectedSatelliteIndex: null,
        cameraResetCounter: state.cameraResetCounter + 1,
        ...(shouldReact
          ? { mascotMessage: reaction.message, mascotMood: reaction.mood }
          : {}),
      };
    }),

  compareAcrossMeridian: () => {
    const state = get();
    const current = getExhibitById(state.activeExhibitId);
    if (!current) return;
    const counterpart = getExhibitById(current.counterpartId);
    if (!counterpart) return;

    const currentYear = getExhibitYearLabel(current);
    const nextYear = getExhibitYearLabel(counterpart);

    set({
      tourStep: null,
      tourAutoPlay: false,
      activeExhibitId: counterpart.id,
      activeWing: counterpart.wing,
      selectedComponentId: null,
      selectedSatelliteIndex: null,
      cameraResetCounter: state.cameraResetCounter + 1,
      ...(state.mascotIntrusion === 'active'
        ? {
            mascotMessage: `Crossing the 2026 Meridian! Comparing ${current.title} (${currentYear}) ↔ ${counterpart.title} (${nextYear}).`,
            mascotMood: 'excited' as const,
          }
        : {}),
      announcement: `Crossed the 2026 Meridian from ${current.title} to ${counterpart.title}.`,
    });
  },

  selectComponent: (componentId) =>
    set((state) => {
      if (
        !componentId ||
        state.tourStep !== null ||
        !state.activeExhibitId ||
        state.mascotIntrusion !== 'active'
      ) {
        return { selectedComponentId: componentId };
      }
      const ex = getExhibitById(state.activeExhibitId);
      const comp = ex?.components.find((c) => c.id === componentId);
      return {
        selectedComponentId: componentId,
        ...(comp
          ? {
              mascotMessage: `Inspecting ${comp.name} (${comp.metricValue}): ${comp.role}.`,
              mascotMood: 'thinking' as const,
            }
          : {}),
      };
    }),

  selectSatellite: (index) =>
    set((state) => ({
      selectedSatelliteIndex: index,
      ...(index !== null &&
      state.tourStep === null &&
      state.mascotIntrusion === 'active'
        ? {
            mascotMessage: `Locked solar-power beam onto SAT-${String(index + 1).padStart(2, '0')}! Check the inspector for live flux telemetry.`,
            mascotMood: 'excited' as const,
          }
        : {}),
    })),

  toggleExhibitActivated: (id) =>
    set((state) => {
      const nextActive = !state.exhibitStates[id].activated;
      const line = nextActive ? ACTIVATE_LINES[id].on : ACTIVATE_LINES[id].off;

      const extra: Partial<MuseumStoreState> = {};
      if (id === 'medical-nanobots') {
        extra.nanobotPlaying = nextActive;
        if (nextActive && state.nanobotStage === 3) {
          extra.nanobotStage = 1;
          extra.nanobotReplayCounter = state.nanobotReplayCounter + 1;
        }
      } else if (id === 'generative-ai' && nextActive) {
        extra.genAIPulseCounter = state.genAIPulseCounter + 1;
      } else if (id === 'neural-chip' && nextActive) {
        extra.neuralPulseCounter = state.neuralPulseCounter + 1;
      } else if (id === 'printing-3d') {
        extra.printPlaying = nextActive;
        if (nextActive && state.printProgress >= 0.99) {
          extra.printProgress = 0.05;
        }
      } else if (id === 'bio-concrete') {
        extra.bioConcretePlaying = nextActive;
        if (nextActive && (state.bioConcreteStage === 0 || state.bioConcreteStage === 3)) {
          extra.bioConcreteStage = 1;
        }
      }

      return {
        exhibitStates: {
          ...state.exhibitStates,
          [id]: {
            ...state.exhibitStates[id],
            activated: nextActive,
          },
        },
        ...extra,
        ...(state.tourStep === null && state.mascotIntrusion === 'active'
          ? { mascotMessage: line, mascotMood: nextActive ? 'excited' : 'idle' }
          : {}),
      };
    }),

  setNanobotStage: (stage) =>
    set((state) => {
      const stageLines: Record<NanobotStage, { msg: string; mood: MascotMood }> = {
        1: {
          msg: 'Stage 1 — Injection & Navigation: Eight biodegradable nanobots cruising alongside red blood cells.',
          mood: 'thinking',
        },
        2: {
          msg: 'Stage 2 — Target & Cellular Repair: Biosensors locked onto the endothelial lesion — repair pulses active!',
          mood: 'excited',
        },
        3: {
          msg: 'Stage 3 — Tissue Restored: Vascular wall sealed to healthy endothelium; nanobots powering down cleanly.',
          mood: 'idle',
        },
      };
      return {
        nanobotStage: stage,
        exhibitStates: {
          ...state.exhibitStates,
          'medical-nanobots': {
            ...state.exhibitStates['medical-nanobots'],
            activated: state.nanobotPlaying && stage !== 3,
          },
        },
        ...(state.tourStep === null && state.mascotIntrusion === 'active'
          ? {
              mascotMessage: stageLines[stage].msg,
              mascotMood: stageLines[stage].mood,
            }
          : {}),
      };
    }),

  setNanobotPlaying: (playing) =>
    set((state) => {
      const restartFromOne = playing && state.nanobotStage === 3;
      const freshNavStart = playing && (state.nanobotStage === 1 || restartFromOne);
      return {
        nanobotPlaying: playing,
        nanobotStage: restartFromOne ? 1 : state.nanobotStage,
        nanobotReplayCounter: freshNavStart
          ? state.nanobotReplayCounter + 1
          : state.nanobotReplayCounter,
        exhibitStates: {
          ...state.exhibitStates,
          'medical-nanobots': {
            ...state.exhibitStates['medical-nanobots'],
            activated: playing,
          },
        },
      };
    }),

  replayNanobotSimulation: () =>
    set((state) => ({
      nanobotStage: 1,
      nanobotPlaying: true,
      nanobotReplayCounter: state.nanobotReplayCounter + 1,
      exhibitStates: {
        ...state.exhibitStates,
        'medical-nanobots': {
          ...state.exhibitStates['medical-nanobots'],
          activated: true,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage:
              'Replaying 3-stage intravascular cellular repair from Stage 1 (Injection & Navigation)!',
            mascotMood: 'excited',
          }
        : {}),
    })),

  /* --- West Wing Exhibit Simulation Actions --- */
  triggerGenAIPrompt: (prompt) =>
    set((state) => ({
      genAIPrompt: prompt,
      genAIPulseCounter: state.genAIPulseCounter + 1,
      exhibitStates: {
        ...state.exhibitStates,
        'generative-ai': {
          ...state.exhibitStates['generative-ai'],
          activated: true,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage: GENAI_PROMPT_SPEECH[prompt],
            mascotMood: 'excited' as const,
          }
        : {}),
    })),

  triggerNeuralIntent: (intent) =>
    set((state) => ({
      neuralIntent: intent,
      neuralPulseCounter: state.neuralPulseCounter + 1,
      exhibitStates: {
        ...state.exhibitStates,
        'neural-chip': {
          ...state.exhibitStates['neural-chip'],
          activated: true,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage: NEURAL_INTENT_SPEECH[intent],
            mascotMood: 'excited' as const,
          }
        : {}),
    })),

  setPrintModel: (model) =>
    set((state) => ({
      printModel: model,
      printProgress: 0.12,
      printPlaying: true,
      exhibitStates: {
        ...state.exhibitStates,
        'printing-3d': {
          ...state.exhibitStates['printing-3d'],
          activated: true,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage: `Loaded "${
              model === 'vase'
                ? 'Twisted Architectural Vase'
                : model === 'gear'
                  ? 'Precision Gear'
                  : 'Lattice Cube'
            }" G-code onto the CoreXY bed — layer-by-layer extrusion running!`,
            mascotMood: 'excited' as const,
          }
        : {}),
    })),

  setPrintProgress: (progress) =>
    set((state) => {
      const clamped = Math.max(0, Math.min(1, progress));
      return {
        printProgress: clamped,
        ...(clamped >= 1
          ? {
              printPlaying: false,
              exhibitStates: {
                ...state.exhibitStates,
                'printing-3d': {
                  ...state.exhibitStates['printing-3d'],
                  activated: false,
                },
              },
            }
          : {}),
      };
    }),

  setPrintPlaying: (playing) =>
    set((state) => {
      const restart = playing && state.printProgress >= 0.99;
      return {
        printPlaying: playing,
        printProgress: restart ? 0.04 : state.printProgress,
        exhibitStates: {
          ...state.exhibitStates,
          'printing-3d': {
            ...state.exhibitStates['printing-3d'],
            activated: playing,
          },
        },
      };
    }),

  resetPrint: () =>
    set((state) => ({
      printProgress: 0,
      printPlaying: false,
      exhibitStates: {
        ...state.exhibitStates,
        'printing-3d': {
          ...state.exhibitStates['printing-3d'],
          activated: false,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage:
              'Build plate cleared and CoreXY gantry homed. Press Print or drag the Layer Progress slider!',
            mascotMood: 'idle' as const,
          }
        : {}),
    })),

  setBioConcreteStage: (stage) =>
    set((state) => ({
      bioConcreteStage: stage,
      exhibitStates: {
        ...state.exhibitStates,
        'bio-concrete': {
          ...state.exhibitStates['bio-concrete'],
          activated: stage > 0 && state.bioConcretePlaying,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage: BIO_STAGE_SPEECH[stage].msg,
            mascotMood: BIO_STAGE_SPEECH[stage].mood,
          }
        : {}),
    })),

  setBioConcretePlaying: (playing) =>
    set((state) => {
      const startAtOne = playing && (state.bioConcreteStage === 0 || state.bioConcreteStage === 3);
      return {
        bioConcretePlaying: playing,
        bioConcreteStage: startAtOne ? 1 : state.bioConcreteStage,
        exhibitStates: {
          ...state.exhibitStates,
          'bio-concrete': {
            ...state.exhibitStates['bio-concrete'],
            activated: playing,
          },
        },
      };
    }),

  resetBioConcrete: () =>
    set((state) => ({
      bioConcreteStage: 0,
      bioConcretePlaying: false,
      exhibitStates: {
        ...state.exhibitStates,
        'bio-concrete': {
          ...state.exhibitStates['bio-concrete'],
          activated: false,
        },
      },
      ...(state.tourStep === null && state.mascotIntrusion === 'active'
        ? {
            mascotMessage: BIO_STAGE_SPEECH[0].msg,
            mascotMood: BIO_STAGE_SPEECH[0].mood,
          }
        : {}),
    })),

  toggleExhibitCutaway: (id) =>
    set((state) => {
      const nextOpen = !state.exhibitStates[id].cutaway;
      const line = nextOpen ? CUTAWAY_LINES[id].open : CUTAWAY_LINES[id].close;
      return {
        exhibitStates: {
          ...state.exhibitStates,
          [id]: {
            ...state.exhibitStates[id],
            cutaway: nextOpen,
          },
        },
        ...(state.tourStep === null && state.mascotIntrusion === 'active'
          ? { mascotMessage: line, mascotMood: nextOpen ? 'thinking' : 'idle' }
          : {}),
      };
    }),

  resetCamera: () =>
    set((state) => ({
      cameraResetCounter: state.cameraResetCounter + 1,
    })),

  /* --- Fact-Checker Actions --- */
  openFactChecker: (prefill = '') =>
    set({
      isFactCheckerOpen: true,
      factCheckerPrefill: prefill,
    }),

  closeFactChecker: () =>
    set({
      isFactCheckerOpen: false,
    }),

  /* --- Mascot & Guided Tour Actions --- */
  setMascotMinimized: (minimized) => {
    set({ mascotMinimized: minimized });
    const next = get();
    saveMascotUIState({
      minimized: next.mascotMinimized,
      intrusion: next.mascotIntrusion,
    });
    persistPrefsIfConsented(next);
  },

  toggleMascotMinimized: () => {
    set((state) => ({ mascotMinimized: !state.mascotMinimized }));
    const next = get();
    saveMascotUIState({
      minimized: next.mascotMinimized,
      intrusion: next.mascotIntrusion,
    });
    persistPrefsIfConsented(next);
  },

  setMascotIntrusion: (level) => {
    set((state) => {
      const feedback =
        level === 'active'
          ? {
              mascotMessage:
                'A.R.C.H.I.E. 98 back in Active mode — full curator commentary and idle tips enabled!',
              mascotMood: 'excited' as const,
            }
          : level === 'discreet'
            ? {
                mascotMessage:
                  'Discreet mode enabled — staying quiet unless you click me, start a tour, or hit an alert.',
                mascotMood: 'idle' as const,
              }
            : {
                mascotMessage:
                  'A.R.C.H.I.E. 98 is muted. Switch back to Discreet or Active anytime.',
                mascotMood: 'idle' as const,
              };
      return {
        mascotIntrusion: level,
        ...feedback,
        announcement: `A.R.C.H.I.E. 98 intrusion set to ${level}.`,
        ...(level === 'muted' && state.tourStep !== null ? {} : {}),
      };
    });
    const next = get();
    saveMascotUIState({
      minimized: next.mascotMinimized,
      intrusion: next.mascotIntrusion,
    });
  },

  setMascotSpeech: (message, mood = 'idle', options) =>
    set((state) => {
      const force = options?.force ?? false;
      if (!force) {
        if (state.mascotIntrusion === 'muted') return state;
        if (
          state.mascotIntrusion === 'discreet' &&
          mood !== 'alert' &&
          mood !== 'retro98'
        ) {
          return state;
        }
      }
      return { mascotMessage: message, mascotMood: mood };
    }),

  setTourStep: (step) => set({ tourStep: step }),

  startGuidedTour: (mode = 'full') => {
    set({
      hasEnteredMuseum: true,
      mascotMinimized: false,
      isFactCheckerOpen: false,
      isLegalModalOpen: false,
      tourMode: mode,
      tourAutoPlay: true,
      ...(mode === 'past'
        ? { activeWing: 'past' as const }
        : mode === 'future'
          ? { activeWing: 'future' as const }
          : {}),
    });
    get().goToTourStep(0);
  },

  goToTourStep: (stepIndex) => {
    const current = get();
    const steps = getTourSteps(current.tourMode);
    const step = steps[stepIndex];
    if (!step) return;

    const nextExhibitStates = { ...current.exhibitStates };
    if (step.exhibitId) {
      const prev = current.exhibitStates[step.exhibitId];
      nextExhibitStates[step.exhibitId] = {
        cutaway: step.triggerCutaway ? true : prev.cutaway,
        activated: step.triggerActivate ? true : prev.activated,
      };
    }

    const targetExhibit = getExhibitById(step.exhibitId);
    const extraSim: Partial<MuseumStoreState> = {};

    if (step.exhibitId === 'medical-nanobots') {
      extraSim.nanobotStage = 2;
      extraSim.nanobotPlaying = true;
    } else if (step.exhibitId === 'generative-ai') {
      extraSim.genAIPrompt = 'wave';
      extraSim.genAIPulseCounter = current.genAIPulseCounter + 1;
    } else if (step.exhibitId === 'neural-chip') {
      extraSim.neuralIntent = 'speech';
      extraSim.neuralPulseCounter = current.neuralPulseCounter + 1;
    } else if (step.exhibitId === 'printing-3d') {
      extraSim.printModel = 'vase';
      extraSim.printProgress = 0.25;
      extraSim.printPlaying = true;
    } else if (step.exhibitId === 'bio-concrete') {
      extraSim.bioConcreteStage = 2;
      extraSim.bioConcretePlaying = true;
    }

    set({
      tourStep: stepIndex,
      activeExhibitId: step.exhibitId,
      ...(targetExhibit ? { activeWing: targetExhibit.wing } : {}),
      selectedComponentId: null,
      selectedSatelliteIndex: null,
      exhibitStates: nextExhibitStates,
      ...extraSim,
      cameraResetCounter: current.cameraResetCounter + 1,
      mascotMessage: step.message,
      mascotMood: step.mood,
      announcement: `Guided tour step ${stepIndex + 1} of ${steps.length}: ${step.title}.`,
      ...(step.openFactChecker
        ? {
            isFactCheckerOpen: true,
            factCheckerPrefill: '',
            tourAutoPlay: false,
          }
        : {}),
    });
  },

  setTourAutoPlay: (autoPlay) => set({ tourAutoPlay: autoPlay }),

  exitGuidedTour: (silent = false) =>
    set((state) => {
      if (state.tourStep === null && !state.tourAutoPlay) return state;
      return {
        tourStep: null,
        tourAutoPlay: false,
        ...(silent || state.mascotIntrusion === 'muted'
          ? {}
          : {
              mascotMessage:
                'Guided tour ended — you have full free control across both wings of the 2026 Meridian.',
              mascotMood: 'idle' as const,
            }),
      };
    }),

  toggleRetroTheme1998: () =>
    set((state) => ({
      retroTheme1998: !state.retroTheme1998,
      mascotMood: !state.retroTheme1998 ? 'retro98' : 'idle',
    })),

  incrementPokeCount: () => {
    const next = get().pokeCount + 1;
    set({ pokeCount: next });
    return next;
  },

  /* --- Entrance & Accessibility Actions --- */
  enterMuseum: (options) => {
    const mode = options?.mode;
    if (mode) {
      get().setViewMode(mode);
    }
    set({
      hasEnteredMuseum: true,
      cameraResetCounter: get().cameraResetCounter + 1,
      announcement:
        'Entered Humans Legacy — The 2026 Meridian Dual-Wing Exhibition Hall.',
    });
    if (options?.startTour) {
      get().startGuidedTour(options.tourMode ?? 'full');
    }
  },

  markSceneReady: () => set({ sceneReady: true }),

  setViewMode: (mode) => {
    const state = get();
    const canUse3D = state.webglSupported;
    const blocked3D = mode === '3d' && !canUse3D;
    const resolved = blocked3D ? '2d' : mode;
    set({
      viewMode: resolved,
      ...(resolved === '2d' ? { sceneReady: true } : {}),
      ...(blocked3D && state.mascotIntrusion !== 'muted'
        ? {
            mascotMessage:
              '3D WebGL rendering is unavailable on this browser — keeping you safely in 2D Interactive Schematic mode.',
            mascotMood: 'alert' as const,
          }
        : {}),
    });
    persistPrefsIfConsented(get());
  },

  setHighContrast: (enabled) => {
    set({ highContrast: enabled });
    persistPrefsIfConsented(get());
  },

  setReducedMotion: (enabled) => {
    set({ reducedMotion: enabled });
    persistPrefsIfConsented(get());
  },

  setLowPowerMode: (enabled) => {
    set({ lowPowerMode: enabled });
    persistPrefsIfConsented(get());
  },

  markWebGLUnavailable: () =>
    set((state) => ({
      webglSupported: false,
      viewMode: '2d',
      sceneReady: true,
      ...(state.mascotIntrusion !== 'muted'
        ? {
            mascotMessage:
              'WebGL hardware acceleration is blocked or unavailable here — I switched safely to the 2D Accessible Catalogue so nothing stops you!',
            mascotMood: 'alert' as const,
          }
        : {}),
      announcement:
        'WebGL is unavailable on this device. Switched automatically to 2D Interactive Museum mode.',
    })),

  announce: (message) => set({ announcement: message }),

  /* --- GDPR Consent & Legal Actions --- */
  setConsentDecision: (preferencesAllowed) => {
    const nextConsent = saveConsent(preferencesAllowed);
    set({
      consent: nextConsent,
      isConsentBannerOpen: false,
    });
    if (preferencesAllowed) {
      persistPrefsIfConsented(get());
    }
  },

  openLegalModal: (tab = 'privacy') =>
    set({
      isLegalModalOpen: true,
      legalTab: tab,
    }),

  closeLegalModal: () => set({ isLegalModalOpen: false }),

  openConsentBanner: () => set({ isConsentBannerOpen: true }),

  clearAllLocalData: () => {
    clearAllMuseumStorage();
    set({
      consent: null,
      isConsentBannerOpen: true,
      mascotMinimized: false,
      mascotIntrusion: 'active',
    });
  },
}));
