import type { ExhibitConfig, ExhibitId, ExhibitWing } from '../types/museum';

/**
 * Symmetrical 4-vs-4 Dual-Wing Exhibition Hall across "THE 2026 MERIDIAN"
 * celebrating the 20th Edition of Nuit de l'Info (2006–2026 → 2026–2046).
 *
 * West Wing (x = -6.6, facing East +X): 2006–2026 ARCHIVE (warm brass/amber trim)
 * East Wing (x = +6.6, facing West -X): 2026–2046 HORIZON (cool silver/ice-cyan trim)
 *
 * Facing pairs across the central aisle:
 *   Pair A (z = +8.4):  Generative AI (2022)         ↔ Quantum Computer (2040)
 *   Pair B (z = +2.0):  Neural Chips / BCI (2024)    ↔ Medical Nanobots (2042)
 *   Pair C (z = -4.4):  Modern 3D Printing (15–25)   ↔ Dyson Swarm (2046)
 *   Pair D (z = -10.8): Self-Healing Concrete (2015) ↔ Fusion Reactor (2044)
 */
export const EXHIBITS: ExhibitConfig[] = [
  /* ===================== WEST WING — THE LAST 20 YEARS (2006–2026) ===================== */
  {
    id: 'generative-ai',
    wing: 'past',
    index: 1,
    bayCode: 'W1',
    year: 2022,
    counterpartId: 'quantum-computer',
    category: 'Artificial Intelligence',
    title: 'Generative AI Core',
    subtitle: 'Tensor Accelerator Superchip & Prompt-to-Form Synthesis',
    status: 'established-science',
    statusRationale:
      'Transformer self-attention architectures (2017) powered by High-Bandwidth Memory (HBM) Tensor Core accelerator chips (2022–2026) are peer-reviewed, globally deployed computer science.',
    summary:
      'A high-density AI Tensor Core silicon superchip flanked by six stacked HBM3e memory modules, demonstrating how tokenized prompts compute across parallel matrix cores to project 3D forms in real time.',
    pedestalPosition: [-6.6, 0, 8.4],
    pedestalRotationY: Math.PI / 2,
    cameraPosition: [0.65, 3.0, 8.4],
    cameraTarget: [-6.6, 1.95, 8.4],
    accentColor: '#e5a93c',
    activateLabel: 'Run Inference Pulse',
    cutawayLabel: 'Lift Heat Spreader',
    sampleFactClaim:
      'Modern generative AI models use Transformer self-attention layers to predict tokens and synthesize structured outputs from statistical patterns, without possessing human consciousness.',
    components: [
      {
        id: 'input-token-layer',
        name: 'HBM3e Memory & Input Token Bus',
        shortLabel: 'HBM3e & Token Bus',
        role: 'High-Bandwidth Model Weight & Prompt Streaming',
        engineeringDetail:
          'Six vertically stacked High-Bandwidth Memory (HBM3e) modules and gold PCB micro-bus traces stream tokenized prompts and billions of FP8 weights into the silicon interposer at 4.8 TB/s.',
        metricLabel: 'Memory Bandwidth',
        metricValue: '4.8 TB/s HBM3e',
      },
      {
        id: 'latent-attention-core',
        name: 'Multi-Head Tensor Silicon Die',
        shortLabel: 'Tensor Core Die',
        role: 'Parallel Matrix Multiplication & Self-Attention',
        engineeringDetail:
          'Mirror-finished silicon interposer housing a 4×4 matrix of dedicated FP8 Tensor Core compute tiles executing 96 parallel self-attention heads simultaneously.',
        metricLabel: 'Compute Matrix',
        metricValue: '16 Tensor Tiles',
      },
      {
        id: 'generative-output-matrix',
        name: 'Generative Output & Holographic Matrix',
        shortLabel: 'Generative Output',
        role: 'Latent-to-Geometry 3D Projection',
        engineeringDetail:
          'Decodes refined latent representations from the Tensor Core silicon into coherent architectural, harmonic wave, or molecular 3D topologies projected above the chip.',
        metricLabel: 'Synthesis Latency',
        metricValue: '42 ms / pass',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Active Prompt', value: 'Architectural Dome' },
        { label: 'Attention Mode', value: 'Multi-Head Standby' },
        { label: 'Precision', value: 'FP8 Tensor Core' },
        { label: 'Model Era', value: '2022–2026 Archive' },
      ],
      active: [
        { label: 'Inference Wave', value: 'Cascade Active' },
        { label: 'Throughput', value: '180 tok/s' },
        { label: 'Latent Entropy', value: '0.18 Converged' },
        { label: 'Output Mesh', value: 'Synthesized OK' },
      ],
    },
  },
  {
    id: 'neural-chip',
    wing: 'past',
    index: 2,
    bayCode: 'W2',
    year: 2024,
    counterpartId: 'medical-nanobots',
    category: 'Neurotechnology',
    title: 'Neural Interface (BCI)',
    subtitle: 'Coin-Sized Cortical Micro-Electrode Implant',
    status: 'established-science',
    statusRationale:
      'High-channel intracortical brain-computer interfaces (BrainGate, Neuralink PRIME, Stanford/UCSF speech BCIs) have demonstrated clinical cursor control and speech decoding in human trials.',
    summary:
      'A translucent cortical model fitted with a coin-sized titanium neural processor and ultra-fine flexible gold micro-electrode threads decoding motor and speech-intent action potentials wirelessly.',
    pedestalPosition: [-6.6, 0, 2.0],
    pedestalRotationY: Math.PI / 2,
    cameraPosition: [0.65, 2.98, 2.0],
    cameraTarget: [-6.6, 1.92, 2.0],
    accentColor: '#d99b43',
    activateLabel: 'Decode Neural Intent',
    cutawayLabel: 'Split Cortical Shell',
    sampleFactClaim:
      'Implantable brain-computer interfaces decode electrical motor-cortex signals to control cursors or synthesize speech, and cannot read private memories or broadcast mind-control.',
    components: [
      {
        id: 'neural-processor',
        name: 'Coin-Sized Titanium Neural Processor',
        shortLabel: 'Neural Processor',
        role: 'Low-Power Spike Amplification & Digitization',
        engineeringDetail:
          'Hermetically sealed biocompatible titanium housing containing ultra-low-noise ASIC amplifiers that digitize microvolt neuronal action potentials in real time.',
        metricLabel: 'Sampling Rate',
        metricValue: '20 kHz / ch',
      },
      {
        id: 'micro-electrodes',
        name: 'Flexible Gold Micro-Electrode Threads',
        shortLabel: 'Micro-Electrodes',
        role: 'Cortical Spike Capture Interface',
        engineeringDetail:
          'Polymer-insulated 5-micron gold-plated electrode filaments flex with natural brain pulsation while recording 1,024 distinct cortical neuron channels.',
        metricLabel: 'Thread Width',
        metricValue: '5 µm Flex',
      },
      {
        id: 'wireless-transceiver',
        name: 'Inductive Wireless Telemetry Transceiver',
        shortLabel: 'Wireless Transceiver',
        role: 'Encrypted Low-Energy Outbound Telemetry',
        engineeringDetail:
          'Transmits compressed neural spike-rate vectors via short-range Bluetooth/inductive telemetry to an external decoder running assistive cursor or speech models.',
        metricLabel: 'Decode Latency',
        metricValue: '14 ms Link',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Active Channels', value: '1,024 Electrodes' },
        { label: 'Intent State', value: 'Awaiting Trigger' },
        { label: 'Spike SNR', value: '14.2 dB Clean' },
        { label: 'Telemetry', value: 'Standby Link' },
      ],
      active: [
        { label: 'Active Channels', value: '1,024 Locked' },
        { label: 'Intent State', value: 'Decoding Active' },
        { label: 'Bitrate', value: '8.4 bps Cursor' },
        { label: 'Telemetry', value: 'Wireless Streaming' },
      ],
    },
  },
  {
    id: 'printing-3d',
    wing: 'past',
    index: 3,
    bayCode: 'W3',
    year: 2025,
    yearLabel: '2015–2025',
    counterpartId: 'dyson-swarm',
    category: 'Additive Manufacturing',
    title: 'Modern 3D Printing',
    subtitle: 'High-Speed CoreXY Multi-Material Extrusion',
    status: 'established-science',
    statusRationale:
      'High-speed CoreXY kinematics, input-shaping resonance compensation, and multi-material additive manufacturing transformed prototyping and aerospace fabrication between 2015 and 2025.',
    summary:
      'An enclosed CoreXY additive manufacturing platform featuring dual linear rails, multi-color PTFE filament feeds, and live layer-by-layer fused polymer extrusion onto a heated build plate.',
    pedestalPosition: [-6.6, 0, -4.4],
    pedestalRotationY: Math.PI / 2,
    cameraPosition: [0.65, 2.98, -4.4],
    cameraTarget: [-6.6, 1.92, -4.4],
    accentColor: '#e08e36',
    activateLabel: 'Start Layer Print',
    cutawayLabel: 'Open Enclosure Walls',
    sampleFactClaim:
      'Additive manufacturing builds 3D parts layer by layer directly from digital CAD files, enabling complex lightweight aerospace lattices impossible to machine from solid blocks.',
    components: [
      {
        id: 'hotend-nozzle',
        name: 'High-Flow All-Metal Hotend & Nozzle',
        shortLabel: 'Hotend & Nozzle',
        role: 'Precision Thermal Polymer Extrusion',
        engineeringDetail:
          'Ceramic heater core and hardened 0.4 mm nozzle melt engineering filaments up to 300 °C at 32 mm³/s volumetric flow with closed-loop PID thermal stability.',
        metricLabel: 'Nozzle Temp',
        metricValue: '220 °C ±0.2',
      },
      {
        id: 'corexy-gantry',
        name: 'CoreXY Articulated Motion Gantry',
        shortLabel: 'CoreXY Gantry',
        role: 'High-Acceleration X/Y Kinematics',
        engineeringDetail:
          'Stationary dual stepper motors drive a lightweight carbon-steel belt gantry with accelerometer input shaping for 500 mm/s travel without ringing artifacts.',
        metricLabel: 'Acceleration',
        metricValue: '20,000 mm/s²',
      },
      {
        id: 'filament-system',
        name: 'Multi-Color Automated Filament System',
        shortLabel: 'Filament System',
        role: 'Synchronized Multi-Material Feed Routing',
        engineeringDetail:
          'Humidity-controlled multi-spool hub feeds color-coded PLA, PETG, and carbon-fiber composites through low-friction PTFE Bowden tubes to the extruder.',
        metricLabel: 'Active Spools',
        metricValue: '3 Channels',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Print Status', value: 'Ready on PEI Bed' },
        { label: 'Nozzle / Bed', value: '220 °C / 60 °C' },
        { label: 'Layer Height', value: '0.16 mm Fine' },
        { label: 'Kinematics', value: 'CoreXY Homed' },
      ],
      active: [
        { label: 'Print Status', value: 'Extruding Layers' },
        { label: 'Nozzle / Bed', value: '220 °C / 60 °C' },
        { label: 'Flow Rate', value: '24.8 mm³/s' },
        { label: 'Kinematics', value: '420 mm/s Active' },
      ],
    },
  },
  {
    id: 'bio-concrete',
    wing: 'past',
    index: 4,
    bayCode: 'W4',
    year: 2015,
    counterpartId: 'fusion-reactor',
    category: 'Living Materials & Sustainable Construction',
    title: 'Self-Healing Bio-Concrete',
    subtitle: 'Bacterial Limestone Calcification Structural Matrix',
    status: 'established-science',
    statusRationale:
      'Pioneered by microbiologist Henk Jonkers at TU Delft (2015), alkaliphilic Bacillus spores embedded with calcium lactate autonomously precipitate sealing limestone (CaCO₃) when cracks admit rainwater.',
    summary:
      'An architectural concrete structural cutaway embedded with translucent micro-capsules of dormant Bacillus bacteria and calcium lactate nutrients that awaken upon water ingress to seal fractures with natural calcite.',
    pedestalPosition: [-6.6, 0, -10.8],
    pedestalRotationY: Math.PI / 2,
    cameraPosition: [0.65, 2.95, -10.8],
    cameraTarget: [-6.6, 1.88, -10.8],
    accentColor: '#d4b24c',
    activateLabel: 'Run Crack & Heal Sim',
    cutawayLabel: 'Reveal Internal Matrix',
    sampleFactClaim:
      'Self-healing bio-concrete developed at TU Delft embeds dormant Bacillus bacteria and calcium lactate that precipitate sealing limestone when cracks admit rainwater.',
    components: [
      {
        id: 'aggregate-matrix',
        name: 'Structural Aggregate Concrete Matrix',
        shortLabel: 'Aggregate Matrix',
        role: 'Load-Bearing Mineral Composite',
        engineeringDetail:
          'High-alkalinity Portland cement binder and graded mineral aggregates engineered to withstand compressive structural loads while sheltering embedded bio-capsules.',
        metricLabel: 'Compressive Load',
        metricValue: '48 MPa',
      },
      {
        id: 'bacillus-capsules',
        name: 'Dormant Bacillus & Lactate Capsules',
        shortLabel: 'Bacillus Capsules',
        role: 'Water-Activated Biological Healing Agent',
        engineeringDetail:
          'Protective clay/polymer micro-pellets preserve alkaliphilic Bacillus pseudofirmus spores dormant for decades until fracturing exposes them to rainwater and oxygen.',
        metricLabel: 'Spore Viability',
        metricValue: 'Up to 200 yrs',
      },
      {
        id: 'calcite-seal',
        name: 'Biogenic Calcite (CaCO₃) Crystal Seal',
        shortLabel: 'Calcite Crystal Seal',
        role: 'Autogenous Limestone Fracture Closure',
        engineeringDetail:
          'Metabolizing calcium lactate produces solid off-white calcium carbonate (limestone) crystals that bridge micro-cracks up to 0.8 mm wide and block rebar corrosion.',
        metricLabel: 'Max Seal Width',
        metricValue: '0.8 mm Crack',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Specimen State', value: 'Intact (Stage 0)' },
        { label: 'Crack Width', value: '0.00 mm Sealed' },
        { label: 'Bacillus Spores', value: 'Dormant Viable' },
        { label: 'Calcite Seal', value: 'Standby' },
      ],
      active: [
        { label: 'Specimen State', value: 'Bio-Healing Active' },
        { label: 'Crack Width', value: '0.65 mm Sealing' },
        { label: 'Bacillus Spores', value: 'Metabolizing H₂O' },
        { label: 'Calcite Seal', value: 'CaCO₃ Precipitating' },
      ],
    },
  },

  /* ===================== EAST WING — THE NEXT 20 YEARS (2026–2046) ===================== */
  {
    id: 'quantum-computer',
    wing: 'future',
    index: 1,
    bayCode: 'E1',
    year: 2040,
    counterpartId: 'generative-ai',
    category: 'Quantum Information Hardware',
    title: 'Cryogenic Quantum Processor',
    subtitle: 'Fault-Tolerant Logical Qubit Architecture',
    status: 'established-science',
    statusRationale:
      'Superconducting dilution refrigeration (15 mK) and surface-code logical error correction are experimentally demonstrated today; 2040 represents modular industrial scaling.',
    summary:
      'A multi-tier dilution cryostat isolating a fault-tolerant logical qubit processor from thermal noise, enabling molecular simulation, catalyst design, and post-quantum cryptography verification.',
    pedestalPosition: [6.6, 0, 8.4],
    pedestalRotationY: -Math.PI / 2,
    cameraPosition: [-0.65, 3.05, 8.4],
    cameraTarget: [6.6, 1.95, 8.4],
    accentColor: '#67d5f7',
    activateLabel: 'Run Quantum Circuit',
    cutawayLabel: 'Open Cryostat Shell',
    sampleFactClaim:
      'Superconducting quantum processors operate near 15 millikelvin inside dilution refrigerators, colder than interstellar space.',
    components: [
      {
        id: 'cryostat-shell',
        name: 'Outer Vacuum Cryostat Shield',
        shortLabel: 'Cryostat Shell',
        role: 'Thermal & Electromagnetic Isolation',
        engineeringDetail:
          'Multi-layer brushed titanium vacuum vessel with mu-metal magnetic shielding that blocks ambient infrared radiation and stray RF interference.',
        metricLabel: 'Internal Vacuum',
        metricValue: '10⁻⁷ mbar',
      },
      {
        id: 'cooling-stages',
        name: 'Multi-Stage Dilution Plates',
        shortLabel: 'Cooling Stages',
        role: 'Stepped Cryogenic Thermal Anchoring',
        engineeringDetail:
          'Four gold-plated oxygen-free copper tiers step temperatures down sequentially from 50 K to 4 K, 800 mK, and 15 mK using a He-3 / He-4 dilution mixing chamber.',
        metricLabel: 'Mixing Stage Temp',
        metricValue: '15 mK',
      },
      {
        id: 'coax-loom',
        name: 'Superconducting Coaxial Loom',
        shortLabel: 'Control Coax',
        role: 'Low-Loss Microwave Gate Delivery',
        engineeringDetail:
          'Attenuated niobium-titanium microwave lines route nanosecond control pulses to qubit junctions while thermally isolating room-temperature electronics.',
        metricLabel: 'Gate Pulse Width',
        metricValue: '18 ns',
      },
      {
        id: 'qpu-core',
        name: 'Fault-Tolerant Logical QPU Die',
        shortLabel: 'Logical QPU',
        role: 'Error-Corrected Quantum Computation',
        engineeringDetail:
          'Sapphire-substrate transmon lattice encoding logical qubits via real-time surface-code syndrome decoding to suppress physical error rates.',
        metricLabel: 'Logical Error Rate',
        metricValue: '10⁻⁹ / cycle',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Mixing Chamber', value: '14.8 mK' },
        { label: 'Logical Qubits', value: 'Standby (0 active)' },
        { label: 'Coherence T2', value: '1.4 ms' },
        { label: 'Cryo Draw', value: '18.2 kW' },
      ],
      active: [
        { label: 'Mixing Chamber', value: '15.1 mK' },
        { label: 'Logical Qubits', value: '1,024 Fault-Tolerant' },
        { label: 'Circuit Depth', value: '48,000 Gates' },
        { label: 'Syndrome Fidelity', value: '99.9992%' },
      ],
    },
  },
  {
    id: 'medical-nanobots',
    wing: 'future',
    index: 2,
    bayCode: 'E2',
    year: 2042,
    counterpartId: 'neural-chip',
    category: 'Bio-Engineering & Precision Medicine',
    title: 'Autonomous Medical Nanobots',
    subtitle: 'Targeted Intravascular Cellular Repair Swarm',
    status: 'plausible-extrapolation',
    statusRationale:
      'Biodegradable micro-swimmers, DNA-origami drug carriers, and intravascular acoustic/magnetic steering exist in preclinical labs today; autonomous swarming cellular repair is a plausible 2040s clinical frontier.',
    summary:
      'A bio-containment display modeling biodegradable micron-scale medical robots navigating laminar blood flow, identifying inflamed endothelial lesions via optical biosensors, and delivering precision cellular repair scaffolds.',
    pedestalPosition: [6.6, 0, 2.0],
    pedestalRotationY: -Math.PI / 2,
    cameraPosition: [-0.65, 2.98, 2.0],
    cameraTarget: [6.6, 1.9, 2.0],
    accentColor: '#2dd4bf',
    activateLabel: 'Run 3-Stage Repair',
    cutawayLabel: 'Open Bio-Chamber',
    sampleFactClaim:
      'Autonomous biodegradable medical nanobots using optical biosensors are projected to deliver targeted cellular repair inside blood vessels by 2042.',
    components: [
      {
        id: 'biosensor-array',
        name: 'Biomarker Optical Biosensor Array',
        shortLabel: 'Biosensor Array',
        role: 'Chemotactic Lesion & Inflammation Detection',
        engineeringDetail:
          'Nose-cone photonic receptors detect localized cytokine and fibrin gradients along vessel walls to distinguish damaged endothelium from healthy tissue.',
        metricLabel: 'Detection Limit',
        metricValue: '0.4 nM',
      },
      {
        id: 'micro-propulsion',
        name: 'Helical Flagellar Micro-Propulsion',
        shortLabel: 'Micro-Propulsion',
        role: 'Low-Reynolds Intravascular Navigation',
        engineeringDetail:
          'Bio-inspired rotating helical micro-propellers overcome viscous drag in capillary blood flow without damaging neighboring erythrocytes.',
        metricLabel: 'Swim Velocity',
        metricValue: '45 µm/s',
      },
      {
        id: 'repair-payload',
        name: 'Targeted Cellular Repair Payload',
        shortLabel: 'Repair Payload',
        role: 'Micro-Scaffold & Growth-Factor Release',
        engineeringDetail:
          'Pressurized hydrogel micro-chambers emit localized fibrin-binding peptides and regenerative factors exclusively upon docking at the lesion site.',
        metricLabel: 'Targeting Precision',
        metricValue: '99.4%',
      },
      {
        id: 'vessel-tissue',
        name: 'Endothelial Vessel & Lesion Zone',
        shortLabel: 'Vessel Tissue',
        role: 'Vascular Cross-Section & Tissue Healing',
        engineeringDetail:
          'Stylized 180-micron arterial segment illustrating real-time progression from inflamed endothelial injury to sealed, healthy cellular regeneration.',
        metricLabel: 'Lumen Diameter',
        metricValue: '180 µm',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Swarm Status', value: 'Stage 1 · Cruise' },
        { label: 'Active Units', value: '8 Micro-Swimmers' },
        { label: 'Lesion Integrity', value: '42% (Damaged)' },
        { label: 'Clearance Mode', value: 'Biodegradable' },
      ],
      active: [
        { label: 'Swarm Status', value: 'Autonomous Sim' },
        { label: 'Active Units', value: '8 Synchronized' },
        { label: 'Flow Shear', value: '1.2 Pa Nominal' },
        { label: 'Biocompatibility', value: 'ISO 10993 Pass' },
      ],
    },
  },
  {
    id: 'dyson-swarm',
    wing: 'future',
    index: 3,
    bayCode: 'E3',
    year: 2046,
    counterpartId: 'printing-3d',
    category: 'Orbital Solar Mega-Engineering',
    title: 'Orbital Dyson Swarm',
    subtitle: 'Autonomous Solar-Collector Constellation',
    status: 'imaginative-speculation',
    statusRationale:
      'Keplerian orbital mechanics and beamed solar energy obey known physics, but deploying a coordinated solar-collector swarm constellation by 2046 is visionary long-horizon speculation.',
    summary:
      'A scale-model heliocentric constellation of ultra-thin hexagonal collector mirrors orbiting in non-intersecting inclined planes, beaming harvested solar flux to an orbital relay hub.',
    pedestalPosition: [6.6, 0, -4.4],
    pedestalRotationY: -Math.PI / 2,
    cameraPosition: [-0.85, 3.05, -4.4],
    cameraTarget: [6.6, 1.98, -4.4],
    accentColor: '#38bdf8',
    activateLabel: 'Engage Power Beaming',
    cutawayLabel: 'Expand Orbital Shells',
    sampleFactClaim:
      'NASA secretly built a completed solid Dyson sphere around Proxima Centauri in 2025.',
    components: [
      {
        id: 'solar-core',
        name: 'Photospheric Star Model',
        shortLabel: 'Star Core',
        role: 'Radiant Fusion Energy Source',
        engineeringDetail:
          'Scale representation of a G-type main-sequence star emitting 3.8 × 10²⁶ W of isotropic electromagnetic radiation harvested by surrounding orbital collectors.',
        metricLabel: 'Solar Flux (0.4 AU)',
        metricValue: '8.5 kW/m²',
      },
      {
        id: 'collector-array',
        name: 'Keplerian Collector Satellites',
        shortLabel: 'Collector Swarm',
        role: 'Autonomous Solar Harvesting & Station-Keeping',
        engineeringDetail:
          'Eighteen independent hexagonal mirrors distributed across three inclined orbital shells use solar radiation pressure for propellant-free attitude trim.',
        metricLabel: 'Orbital Shells',
        metricValue: '3 Inclined Planes',
      },
      {
        id: 'orbital-relay',
        name: 'Coherent Power Relay Station',
        shortLabel: 'Orbital Relay',
        role: 'Optical-to-Microwave Energy Aggregation',
        engineeringDetail:
          'Equatorial collector node receives phase-locked laser beams from passing swarm elements and down-converts energy for long-range space infrastructure.',
        metricLabel: 'Link Efficiency',
        metricValue: '64% End-to-End',
      },
      {
        id: 'thermal-radiators',
        name: 'Infrared Thermal Radiator Wings',
        shortLabel: 'Radiator Wings',
        role: 'Waste-Heat Rejection in Vacuum',
        engineeringDetail:
          'High-emissivity carbon-composite fins reject thermodynamic conversion losses via infrared radiation so relay electronics remain within operating bounds.',
        metricLabel: 'Rejection Temp',
        metricValue: '620 K',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Swarm Mode', value: 'Keplerian Cruise' },
        { label: 'Active Nodes', value: '18 / 18 Nominal' },
        { label: 'Beamed Power', value: 'Standby' },
        { label: 'Shell Separation', value: 'Nominal' },
      ],
      active: [
        { label: 'Swarm Mode', value: 'Coherent Beaming' },
        { label: 'Active Nodes', value: '18 Phase-Locked' },
        { label: 'Beamed Power', value: '4.2 GW Prototype' },
        { label: 'Relay Temp', value: '618 K Stable' },
      ],
    },
  },
  {
    id: 'fusion-reactor',
    wing: 'future',
    index: 4,
    bayCode: 'E4',
    year: 2044,
    counterpartId: 'bio-concrete',
    category: 'High-Field Fusion Energy',
    title: 'Compact HTS Fusion Tokamak',
    subtitle: 'High-Field Magnetic Confinement Power Core',
    status: 'plausible-extrapolation',
    statusRationale:
      'D-T magnetic confinement physics and REBCO high-temperature superconducting magnets are experimentally validated; continuous Q > 10 net-electric grid operation is an active 2040s engineering milestone.',
    summary:
      'A high-magnetic-field compact tokamak using rare-earth barium copper oxide (REBCO) coils to confine deuterium-tritium plasma at 150 million °C and breed its own tritium fuel.',
    pedestalPosition: [6.6, 0, -10.8],
    pedestalRotationY: -Math.PI / 2,
    cameraPosition: [-0.65, 2.98, -10.8],
    cameraTarget: [6.6, 1.9, -10.8],
    accentColor: '#7dd3fc',
    activateLabel: 'Ignite Plasma Confinement',
    cutawayLabel: 'Section Vessel Cutaway',
    sampleFactClaim:
      'High-temperature superconducting REBCO magnets allow more compact tokamak fusion reactors by generating stronger magnetic fields.',
    components: [
      {
        id: 'rebco-coils',
        name: 'REBCO Toroidal Field Magnets',
        shortLabel: 'HTS Coils',
        role: 'High-Field Magnetic Confinement',
        engineeringDetail:
          'Twelve D-shaped superconducting magnets wound with REBCO tape produce a 12-tesla on-axis magnetic cage that compresses plasma volume by an order of magnitude.',
        metricLabel: 'On-Axis Field',
        metricValue: '12.4 T',
      },
      {
        id: 'plasma-core',
        name: 'Helical D-T Plasma Torus',
        shortLabel: 'Plasma Core',
        role: 'Sustained Thermonuclear Ignition',
        engineeringDetail:
          'Ionized deuterium-tritium fuel held away from vessel walls along twisted helical field lines so alpha-particle self-heating sustains fusion burn.',
        metricLabel: 'Core Temperature',
        metricValue: '150 M °C',
      },
      {
        id: 'breeding-blanket',
        name: 'Lithium Tritium-Breeding Blanket',
        shortLabel: 'Breeding Blanket',
        role: 'Neutron Capture & Fuel Self-Sufficiency',
        engineeringDetail:
          'Molten-salt lithium blanket absorbs 14.1 MeV fusion neutrons, converting kinetic energy to thermal steam power while transmuting lithium into fresh tritium.',
        metricLabel: 'Tritium Ratio',
        metricValue: '1.12 TBR',
      },
      {
        id: 'diverter-ring',
        name: 'Armored Magnetic Diverter Ring',
        shortLabel: 'Diverter Ring',
        role: 'Helium Ash Exhaust & Heat Rejection',
        engineeringDetail:
          'Water-cooled tungsten-armored lower exhaust channel sweeps fused helium ash and extreme scrape-off heat loads safely out of the plasma chamber.',
        metricLabel: 'Peak Heat Flux',
        metricValue: '14 MW/m²',
      },
    ],
    telemetry: {
      idle: [
        { label: 'Plasma State', value: 'Magnetic Standby' },
        { label: 'Energy Gain (Q)', value: '0.0 (Pre-Ignition)' },
        { label: 'Toroidal Field', value: '12.4 Tesla' },
        { label: 'Net Grid Output', value: '0 MW' },
      ],
      active: [
        { label: 'Plasma State', value: 'H-Mode Burn Active' },
        { label: 'Energy Gain (Q)', value: 'Q = 11.4 Sustained' },
        { label: 'Core Temp', value: '152 Million °C' },
        { label: 'Net Grid Output', value: '240 MWe' },
      ],
    },
  },
];

export const PAST_EXHIBITS: ExhibitConfig[] = EXHIBITS.filter(
  (ex) => ex.wing === 'past',
);

export const FUTURE_EXHIBITS: ExhibitConfig[] = EXHIBITS.filter(
  (ex) => ex.wing === 'future',
);

export const EXHIBIT_MAP: Record<ExhibitId, ExhibitConfig> = Object.fromEntries(
  EXHIBITS.map((ex) => [ex.id, ex]),
) as Record<ExhibitId, ExhibitConfig>;

export interface MeridianPair {
  id: 'A' | 'B' | 'C' | 'D';
  z: number;
  pastId: ExhibitId;
  futureId: ExhibitId;
  theme: string;
}

export const MERIDIAN_PAIRS: MeridianPair[] = [
  {
    id: 'A',
    z: 8.4,
    pastId: 'generative-ai',
    futureId: 'quantum-computer',
    theme: 'Computation & Intelligence',
  },
  {
    id: 'B',
    z: 2.0,
    pastId: 'neural-chip',
    futureId: 'medical-nanobots',
    theme: 'Human Augmentation & Precision Medicine',
  },
  {
    id: 'C',
    z: -4.4,
    pastId: 'printing-3d',
    futureId: 'dyson-swarm',
    theme: 'Fabrication & Orbital Engineering',
  },
  {
    id: 'D',
    z: -10.8,
    pastId: 'bio-concrete',
    futureId: 'fusion-reactor',
    theme: 'Sustainable Infrastructure & Clean Power',
  },
];

export function getExhibitById(id: ExhibitId | null): ExhibitConfig | null {
  return id ? EXHIBIT_MAP[id] : null;
}

export function getExhibitsByWing(wing: ExhibitWing): ExhibitConfig[] {
  return wing === 'past' ? PAST_EXHIBITS : FUTURE_EXHIBITS;
}

export function getExhibitYearLabel(config: ExhibitConfig): string {
  return config.yearLabel ?? String(config.year);
}
