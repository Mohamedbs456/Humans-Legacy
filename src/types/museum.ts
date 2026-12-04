export type ExhibitWing = 'past' | 'future';

export type ExhibitId =
  | 'generative-ai'
  | 'neural-chip'
  | 'printing-3d'
  | 'bio-concrete'
  | 'quantum-computer'
  | 'medical-nanobots'
  | 'fusion-reactor'
  | 'dyson-swarm';

export type NanobotStage = 1 | 2 | 3;
export type GenAIPrompt = 'dome' | 'wave' | 'lattice';
export type NeuralIntent = 'cursor' | 'speech' | 'grip';
export type PrintModel = 'vase' | 'gear' | 'cube';
export type BioConcreteStage = 0 | 1 | 2 | 3;
export type TourMode = 'full' | 'past' | 'future';

export type ScientificStatus =
  | 'established-science'
  | 'plausible-extrapolation'
  | 'imaginative-speculation';

export interface ExhibitComponentInfo {
  id: string;
  name: string;
  shortLabel: string;
  role: string;
  engineeringDetail: string;
  metricLabel: string;
  metricValue: string;
}

export interface ExhibitTelemetryItem {
  label: string;
  value: string;
}

export interface ExhibitConfig {
  id: ExhibitId;
  wing: ExhibitWing;
  /** 1-based position within its wing (1..4) */
  index: number;
  /** Architectural bay code, e.g. W1..W4 (West Wing) or E1..E4 (East Wing) */
  bayCode: string;
  year: number;
  /** Display year or span (e.g. "2015–2025"), falls back to String(year) */
  yearLabel?: string;
  /** Facing exhibit directly across the 2026 Meridian central aisle */
  counterpartId: ExhibitId;
  category: string;
  title: string;
  subtitle: string;
  status: ScientificStatus;
  statusRationale: string;
  summary: string;
  pedestalPosition: [number, number, number];
  pedestalRotationY?: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  accentColor: string;
  activateLabel: string;
  cutawayLabel: string;
  sampleFactClaim: string;
  components: ExhibitComponentInfo[];
  telemetry: {
    idle: ExhibitTelemetryItem[];
    active: ExhibitTelemetryItem[];
  };
}

export interface ExhibitRuntimeState {
  activated: boolean;
  cutaway: boolean;
}

/**
 * Props injected by ExhibitWrapper into every registered 3D exhibit component.
 * New exhibits only need to implement this contract to plug into the museum.
 */
export interface ExhibitRenderProps {
  config: ExhibitConfig;
  isFocused: boolean;
  activated: boolean;
  cutaway: boolean;
  selectedComponentId: string | null;
  selectedSatelliteIndex: number | null;
  reducedMotion: boolean;
  /** Focuses the exhibit if needed, otherwise toggles selection of a sub-component. */
  onSelectComponent: (componentId: string) => void;
  /** Focuses the exhibit if needed, otherwise toggles a satellite/sub-element lock. */
  onSelectSatellite: (index: number) => void;
}

/* --- Défi #1: Info ou intox ? --- */
export type FactVerdict =
  | 'verified'
  | 'plausible'
  | 'unverified'
  | 'misleading'
  | 'intox';

export type ArchiveTopic =
  | 'ai-neuro'
  | 'materials-fab'
  | 'quantum'
  | 'nanomedicine'
  | 'fusion'
  | 'space'
  | 'general-science';

export interface FactEntry {
  id: string;
  referenceCode: string;
  topic: ArchiveTopic;
  canonicalClaim: string;
  /** Whether the canonicalClaim itself is scientifically true, plausible forecast, or false myth */
  polarity: 'true' | 'plausible' | 'false';
  /** Concept groups (array of synonym/stem arrays): at least 2 groups must match for archive verification */
  conceptGroups: string[][];
  keywords: string[];
  verdict: FactVerdict;
  epistemicTag: ScientificStatus | 'debunked-myth';
  baseScore: number;
  source: string;
  year: string;
  explanation: string;
}

export interface FactBreakdownCriterion {
  id: string;
  name: string;
  weight: number; // e.g. 0.40, 0.25, 0.20, 0.15
  subScore: number; // 0..100
  weightedContribution: number; // weight * subScore
  delta: number;
  status: 'positive' | 'neutral' | 'warning' | 'negative';
  detail: string;
}

export interface FactHighlightTrigger {
  phrase: string;
  kind: 'evidence' | 'red-flag';
}

export interface FactInlineSpan {
  start: number;
  end: number;
  text: string;
  kind: 'evidence' | 'red-flag';
  reason: string;
}

export interface ArchiveMatchDetail {
  entry: FactEntry;
  similarity: number;
  matchedConcepts: string[];
  polarityRelation: 'agrees' | 'contradicts';
}

export interface FactAnalysisResult {
  input: string;
  score: number;
  rawWeightedScore: number;
  formulaSummary: string;
  capAppliedNote?: string;
  verdict: FactVerdict;
  verdictLabel: string;
  epistemicTag: ScientificStatus | 'debunked-myth';
  archiveStatus: 'verified-match' | 'contradicts-archive' | 'not-in-archive';
  breakdown: FactBreakdownCriterion[];
  highlightedTriggers: FactHighlightTrigger[];
  inlineSpans: FactInlineSpan[];
  matchedArchiveEntry?: FactEntry;
  archiveMatchDetail?: ArchiveMatchDetail;
  relatedArchiveEntries: FactEntry[];
  explanation: string;
  criticalThinkingTips: string[];
}

/* --- Défi #2: Retro Mascot --- */
export type MascotMood = 'idle' | 'excited' | 'thinking' | 'alert' | 'retro98';
export type MascotIntrusion = 'active' | 'discreet' | 'muted';

export interface MascotUIState {
  minimized: boolean;
  intrusion: MascotIntrusion;
}

/* --- Défi #3: Conforme by design (GDPR) --- */
export interface ConsentState {
  necessary: true;
  preferences: boolean;
  analytics: false;
  timestamp: string;
  version: number;
}

export interface SavedUserPreferences {
  highContrast: boolean;
  reducedMotion: boolean;
  lowPowerMode: boolean;
  mascotMinimized: boolean;
  viewMode: '3d' | '2d';
}

export type LegalTab = 'privacy' | 'legal' | 'preferences';
