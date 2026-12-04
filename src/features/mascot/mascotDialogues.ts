import type { ExhibitId, MascotMood, TourMode } from '../../types/museum';

export interface GuidedTourStep {
  title: string;
  message: string;
  mood: MascotMood;
  exhibitId: ExhibitId | null;
  triggerCutaway?: boolean;
  triggerActivate?: boolean;
  openFactChecker?: boolean;
}

const INTRO_FULL: GuidedTourStep = {
  title: 'Grand Entrance · The 2026 Meridian',
  message:
    'Greetings, archivist! Celebrate the 20th Edition of Nuit de l’Info across our 40-Year Dual-Wing Pavilion: West Wing (2006–2026) facing East Wing (2026–2046)!',
  mood: 'excited',
  exhibitId: null,
};

const INTRO_PAST: GuidedTourStep = {
  title: 'West Wing · 2006–2026 Archive',
  message:
    'Welcome to the West Wing! Let me guide you through four real-world breakthroughs from the past twenty years — all verified Established Science.',
  mood: 'excited',
  exhibitId: null,
};

const INTRO_FUTURE: GuidedTourStep = {
  title: 'East Wing · 2026–2046 Horizon',
  message:
    'Welcome to the East Wing! Let us glide down the next twenty years of engineering — transparently tagged from Established Science to Speculation.',
  mood: 'excited',
  exhibitId: null,
};

const PAST_TOUR_STEPS: GuidedTourStep[] = [
  {
    title: '2022 · Generative AI Core (Bay W1)',
    message:
      'West Wing W1 (Established Science): Watch prompt tokens cascade upward through multi-head attention to sculpt 3D forms in the holographic apex chamber!',
    mood: 'excited',
    exhibitId: 'generative-ai',
    triggerActivate: true,
  },
  {
    title: '2024 · Neural Interface (Bay W2)',
    message:
      'West Wing W2 (Established Science): Ultra-fine 5-micron golden electrodes under a coin-sized titanium implant capture cortical motor spikes wirelessly!',
    mood: 'thinking',
    exhibitId: 'neural-chip',
    triggerActivate: true,
  },
  {
    title: '2015–2025 · Modern 3D Printing (Bay W3)',
    message:
      'West Wing W3 (Established Science): Watch the CoreXY gantry extrude crisp horizontal layers in real time — or scrub the layer progress slider yourself!',
    mood: 'excited',
    exhibitId: 'printing-3d',
    triggerCutaway: true,
    triggerActivate: true,
  },
  {
    title: '2015 · Self-Healing Bio-Concrete (Bay W4)',
    message:
      'West Wing W4 (Established Science): Dormant Bacillus bacteria awaken with rainwater to seal structural cracks in solid limestone (CaCO₃)!',
    mood: 'thinking',
    exhibitId: 'bio-concrete',
    triggerActivate: true,
  },
];

const FUTURE_TOUR_STEPS: GuidedTourStep[] = [
  {
    title: '2040 · Cryogenic Quantum Processor (Bay E1)',
    message:
      'East Wing E1 (Established Science): Paired across the Meridian with Generative AI — four gilded dilution stages cooling 1,024 logical qubits to 15 mK!',
    mood: 'thinking',
    exhibitId: 'quantum-computer',
    triggerCutaway: true,
    triggerActivate: true,
  },
  {
    title: '2042 · Autonomous Medical Nanobots (Bay E2)',
    message:
      'East Wing E2 (Plausible Extrapolation): Facing Neural Chips across the aisle — eight biodegradable micro-swimmers lock onto the vascular lesion to repair tissue!',
    mood: 'excited',
    exhibitId: 'medical-nanobots',
    triggerCutaway: true,
    triggerActivate: true,
  },
  {
    title: '2046 · Orbital Dyson Swarm (Bay E3)',
    message:
      'East Wing E3 (Imaginative Speculation): Facing Modern 3D Printing — autonomous hexagonal solar mirrors orbiting in three inclined planes with laser power beaming.',
    mood: 'idle',
    exhibitId: 'dyson-swarm',
    triggerCutaway: true,
    triggerActivate: true,
  },
  {
    title: '2044 · Compact HTS Fusion Tokamak (Bay E4)',
    message:
      'East Wing E4 (Plausible Extrapolation): Paired with Bio-Concrete — REBCO superconducting magnets confine 150-million-degree D-T plasma cleanly.',
    mood: 'excited',
    exhibitId: 'fusion-reactor',
    triggerCutaway: true,
    triggerActivate: true,
  },
];

const OUTRO_VERIFIER: GuidedTourStep = {
  title: 'Archive Verification Terminal',
  message:
    'Final stop: our "Info ou intox ?" terminal! Cross-reference real breakthroughs and viral myths across all 40 years using our transparent weighted formula.',
  mood: 'excited',
  exhibitId: null,
  openFactChecker: true,
};

export const TOUR_TRACKS: Record<TourMode, GuidedTourStep[]> = {
  full: [
    INTRO_FULL,
    ...PAST_TOUR_STEPS,
    ...FUTURE_TOUR_STEPS,
    OUTRO_VERIFIER,
  ],
  past: [INTRO_PAST, ...PAST_TOUR_STEPS, OUTRO_VERIFIER],
  future: [INTRO_FUTURE, ...FUTURE_TOUR_STEPS, OUTRO_VERIFIER],
};

/** Default full 40-year tour sequence kept exported for compatibility. */
export const GUIDED_TOUR_STEPS: GuidedTourStep[] = TOUR_TRACKS.full;

export function getTourSteps(mode: TourMode): GuidedTourStep[] {
  return TOUR_TRACKS[mode];
}

export const EXHIBIT_FOCUS_LINES: Record<
  ExhibitId,
  { message: string; mood: MascotMood }
> = {
  'generative-ai': {
    message:
      'Bay W1 (2022): Pick a Prompt-to-Form button in the panel to send luminous inference waves up into the holographic sculpture — or jump across the 2026 Meridian to Quantum!',
    mood: 'excited',
  },
  'neural-chip': {
    message:
      'Bay W2 (2024): Trigger Move Cursor, Synthesize Speech, or Grip Reflex to watch cortical pulses climb the golden micro-threads into the titanium processor!',
    mood: 'thinking',
  },
  'printing-3d': {
    message:
      'Bay W3 (2015–2025): Choose a Vase, Gear, or Lattice Cube and press Print or drag the Layer Progress slider to watch CoreXY extrusion build live!',
    mood: 'excited',
  },
  'bio-concrete': {
    message:
      'Bay W4 (2015): Step through Stress Crack → Rainwater → Limestone Calcification to watch dormant Bacillus spores heal solid concrete!',
    mood: 'thinking',
  },
  'quantum-computer': {
    message:
      'Bay E1 (2040): Open the Cryostat Shell (key C) to inspect the four gilded dilution stages cooled to 15 mK — or compare across 2026 with Generative AI!',
    mood: 'thinking',
  },
  'medical-nanobots': {
    message:
      'Bay E2 (2042): Run the 3-Stage Cellular Repair simulation or jump straight to Stage 1, 2, or 3 to watch the swarm heal the vessel wall!',
    mood: 'excited',
  },
  'dyson-swarm': {
    message:
      'Bay E3 (2046): Engage Power Beaming (Space) or click any orbiting collector mirror to lock a live solar-flux beam!',
    mood: 'idle',
  },
  'fusion-reactor': {
    message:
      'Bay E4 (2044): Hit Space to ignite the helical D-T plasma loop, or open the 120° vessel cutaway to inspect the lithium blanket.',
    mood: 'excited',
  },
};

export const CUTAWAY_LINES: Record<ExhibitId, { open: string; close: string }> = {
  'generative-ai': {
    open: 'Heat spreader lifted! Look right inside the CoWoS silicon interposer — 16 Tensor Core tiles flanked by 6 HBM3e stacks!',
    close: 'Vapor-chamber heat spreader lowered back over the AI Tensor Superchip.',
  },
  'neural-chip': {
    open: 'Translucent cortical hemispheres parted! Follow the 16 ultra-fine flexible gold micro-electrode threads into the motor cortex.',
    close: 'Cortical enclosure re-aligned into intact clinical view.',
  },
  'printing-3d': {
    open: 'CoreXY acrylic enclosure panels slid open! Inspect the dual linear rails, ceramic hotend, and heated PEI build plate unobstructed.',
    close: 'Thermal print chamber panels closed for draft-free extrusion.',
  },
  'bio-concrete': {
    open: 'Outer concrete cladding retracted! You can now inspect the embedded amber Bacillus capsules and calcite mineralization across the matrix.',
    close: 'Outer structural concrete surface restored.',
  },
  'quantum-computer': {
    open: 'Cryostat shield retracted! Watch your fingers near the 15 mK mixing chamber—colder than interstellar space.',
    close: 'Vacuum shield sealed. Thermal isolation restored to 10⁻⁷ mbar.',
  },
  'medical-nanobots': {
    open: 'Bio-containment glass raised! You now have an unobstructed cross-section of the arterial lumen and nanobot swarm.',
    close: 'Bio-containment chamber sealed in sterile laminar circulation.',
  },
  'dyson-swarm': {
    open: 'Orbital shells expanded radially! Notice the three non-intersecting Keplerian inclination planes (0.4 to 1.0 AU).',
    close: 'Orbital shells returned to nominal heliocentric scale.',
  },
  'fusion-reactor': {
    open: '120° vessel sector removed! You can now see the lithium breeding cross-section and armored tungsten divertor.',
    close: 'Tokamak sector sealed and toroidal coils locked back into alignment.',
  },
};

export const ACTIVATE_LINES: Record<ExhibitId, { on: string; off: string }> = {
  'generative-ai': {
    on: 'Inference pulse cascading upward! Attention matrices locked onto your selected holographic geometry.',
    off: 'Generative lattice resting in low-power inference standby.',
  },
  'neural-chip': {
    on: 'Cortical spike train decoded! Wireless telemetry rings streaming live motor/speech intent.',
    off: 'Neural processor returned to quiet baseline cortical monitoring.',
  },
  'printing-3d': {
    on: 'CoreXY toolhead extruding at 220 °C! Watch horizontal layers stack cleanly onto the heated bed.',
    off: '3D print paused cleanly — drag the Layer Progress slider anytime to inspect individual slices.',
  },
  'bio-concrete': {
    on: 'Running full 3-stage Crack & Bio-Repair sequence! Watch rainwater awaken the Bacillus capsules to form solid limestone.',
    off: 'Bio-concrete simulation paused — jump to any stage or reset the specimen freely.',
  },
  'quantum-computer': {
    on: 'Microwave gate pulses descending the niobium coax loom! 1,024 fault-tolerant logical qubits online.',
    off: 'Quantum circuit paused. QPU resting in coherent cryogenic standby.',
  },
  'medical-nanobots': {
    on: '3-Stage intravascular cellular repair simulation running! Follow the swarm from bloodstream cruise to tissue restoration.',
    off: 'Medical nanobot simulation paused. You can inspect any stage or component freely.',
  },
  'dyson-swarm': {
    on: 'Coherent optical-to-microwave power beaming engaged! Relay radiators rejecting waste heat at 618 K.',
    off: 'Swarm collectors returned to passive Keplerian station-keeping.',
  },
  'fusion-reactor': {
    on: 'Magnetic confinement active! Helical plasma burn sustaining Q = 11.4 at 152 million °C.',
    off: 'Plasma safely quenched in milliseconds—zero runaway risk in magnetic confinement.',
  },
};

export const INACTIVITY_TIMEOUT_MS = 30_000;

export const IDLE_TIPS: {
  overview: string[];
  focused: string[];
} = {
  overview: [
    'Still taking in the 2026 Meridian? Click any pedestal, press W to switch wings, or launch my 40-Year Tour below!',
    'Curious how 2006–2026 breakthroughs shaped 2046? Pick any bay (Keys 1–4) and click Compare Across 2026 ↔!',
    'Want to test a viral tech rumor? Open Info ou intox ? (Key V) to verify any claim against our 40-record archive!',
  ],
  focused: [
    'Tip: Click Compare Across 2026 ↔ (Key X) to glide straight across the aisle to this exhibit’s 20-year counterpart!',
    'Try pressing C for the cutaway view, Space to run the simulation, or launch the 40-Year Tour for the full guided arc!',
    'Spot a bold claim about this technology? Click Verify a claim about this exhibit at the bottom of the inspector!',
  ],
};

export const POKE_LINES: Array<{ threshold: number; message: string; mood: MascotMood }> = [
  {
    threshold: 1,
    message:
      'Beep! Press W to toggle between 2006–2026 Past and 2026–2046 Future wings, 1–4 for bays, or X to compare across the 2026 Meridian!',
    mood: 'idle',
  },
  {
    threshold: 3,
    message: 'Careful—my 1998 cathode-ray phosphor is vintage museum hardware!',
    mood: 'thinking',
  },
  {
    threshold: 5,
    message:
      'EASTER EGG UNLOCKED [LOG 1998.04]: "Stop poking my CRT! Fun fact: try the Konami Code (↑↑↓↓←→←→BA) for authentic 90s phosphor mode!"',
    mood: 'retro98',
  },
];
