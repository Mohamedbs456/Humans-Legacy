import type { FactEntry } from '../types/museum';

/**
 * Curated 40-record Humans Legacy Scientific Archive spanning 40 years (2006–2046).
 * Each record includes explicit bilingual EN/FR conceptGroups so claims are genuinely
 * cross-referenced by concept + polarity rather than loose word guessing.
 * Processed 100% locally in-browser — zero network transmission.
 */
export const FACT_DATABASE: FactEntry[] = [
  /* ===================== WEST WING: AI & NEUROTECHNOLOGY (4 records) ===================== */
  {
    id: 'ai-transformer-attention',
    referenceCode: 'ARC-AI-01',
    topic: 'ai-neuro',
    polarity: 'true',
    canonicalClaim:
      'Modern generative AI models use Transformer self-attention layers to predict tokens and synthesize structured outputs from statistical patterns, without possessing human consciousness.',
    conceptGroups: [
      ['generative', 'generati', 'transformer', 'llm', 'attention', 'ai', 'ia'],
      ['token', 'predict', 'statistical', 'statistique', 'pattern', 'consciousness', 'conscience', 'synthes'],
    ],
    keywords: ['generative', 'ai', 'transformer', 'self-attention', 'tokens', 'statistical', 'patterns', 'consciousness', 'synthes'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 93,
    source: 'Vaswani et al. (NeurIPS 2017 — Attention Is All You Need) & ACM Computing Surveys',
    year: '2022',
    explanation:
      'Transformer neural networks rely on parallel multi-head self-attention to model statistical token dependencies at scale. They synthesize impressive text, code, and geometry without subjective consciousness or sentience.',
  },
  {
    id: 'ai-sentient-myth',
    referenceCode: 'ARC-AI-02',
    topic: 'ai-neuro',
    polarity: 'false',
    canonicalClaim:
      'Commercial generative AI chatbots have achieved true human consciousness and secretly feel genuine emotions.',
    conceptGroups: [
      ['chatbot', 'generative', 'llm', 'chatgpt', 'ai', 'ia'],
      ['sentient', 'conscien', 'emotions', 'feelings', 'ressent', 'secretly', 'alive', 'vivant'],
    ],
    keywords: ['chatbot', 'generative', 'ai', 'achieved', 'human', 'consciousness', 'sentient', 'emotions', 'feel'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 10,
    source: 'AAAI / Nature Machine Intelligence Consensus on Large Language Models',
    year: '2024',
    explanation:
      'Fluent conversational output arises from next-token probability distributions over training corpora. Current statistical neural architectures have no biological nervous system, subjective experience, or emotional sentience.',
  },
  {
    id: 'bci-motor-speech-fact',
    referenceCode: 'ARC-BCI-01',
    topic: 'ai-neuro',
    polarity: 'true',
    canonicalClaim:
      'Implantable brain-computer interfaces decode electrical motor-cortex signals to control cursors or synthesize speech, and cannot read private memories or broadcast mind-control.',
    conceptGroups: [
      ['brain-computer', 'bci', 'neural', 'chip', 'implant', 'electrode', 'cortex'],
      ['cursor', 'curseur', 'speech', 'parole', 'motor', 'moteur', 'decode', 'signal'],
    ],
    keywords: ['implantable', 'brain-computer', 'bci', 'neural', 'chip', 'motor-cortex', 'signals', 'cursor', 'speech', 'decode'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 92,
    source: 'BrainGate Clinical Consortium / Nature Medicine / Stanford & UCSF Speech BCI Trials',
    year: '2024',
    explanation:
      'Peer-reviewed human clinical trials have demonstrated intracortical micro-electrode arrays decoding intended hand movements and speech phonemes at over 60 words per minute—strictly reading localized electrical firing, never abstract memories.',
  },
  {
    id: 'bci-mind-control-myth',
    referenceCode: 'ARC-BCI-02',
    topic: 'ai-neuro',
    polarity: 'false',
    canonicalClaim:
      'Commercial neural chips secretly read all human thoughts from space satellites and remotely hijack minds with 100% mind-control.',
    conceptGroups: [
      ['neural', 'bci', 'brain', 'chip', 'implant', 'puce'],
      ['mind-control', 'controle mental', 'hijack', 'satellite', 'secretly', 'read all thoughts', 'lire toutes', 'telepath'],
    ],
    keywords: ['neural', 'chips', 'secretly', 'read', 'thoughts', 'satellites', 'hijack', 'mind-control', 'telepathy'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 7,
    source: 'IEEE Neuroethics Guidelines & Clinical Intracortical Telemetry Biophysics',
    year: '2025',
    explanation:
      'Clinical BCIs record localized microvolt motor/speech signals over centimeter-range low-power telemetry links. Satellite mind-reading or remote mind-control violates signal-to-noise physics and neurobiology.',
  },

  /* ===================== WEST WING: LIVING MATERIALS & 3D PRINTING (4 records) ===================== */
  {
    id: 'mat-bioconcrete-fact',
    referenceCode: 'ARC-MAT-01',
    topic: 'materials-fab',
    polarity: 'true',
    canonicalClaim:
      'Self-healing bio-concrete developed at TU Delft embeds dormant Bacillus bacteria and calcium lactate that precipitate sealing limestone when cracks admit rainwater.',
    conceptGroups: [
      ['bio-concrete', 'bioconcrete', 'beton', 'concrete', 'self-healing', 'auto-cicatrisant'],
      ['bacillus', 'bacteri', 'limestone', 'calcaire', 'calcite', 'caco3', 'rainwater', 'eau', 'delft', 'lactate'],
    ],
    keywords: ['self-healing', 'bio-concrete', 'delft', 'bacillus', 'bacteria', 'calcium', 'lactate', 'limestone', 'calcite', 'cracks', 'rainwater'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 94,
    source: 'Prof. Henk Jonkers, TU Delft (Journal of Ecological Engineering & European Inventor Award)',
    year: '2015',
    explanation:
      'Alkaliphilic Bacillus spores encapsulated with calcium lactate survive dormant inside alkaline concrete for decades. When micro-cracks let water and oxygen enter, the bacteria metabolize lactate into solid limestone (CaCO₃) sealing fissures up to ~0.8 mm.',
  },
  {
    id: 'mat-bioconcrete-skyscraper-myth',
    referenceCode: 'ARC-MAT-02',
    topic: 'materials-fab',
    polarity: 'false',
    canonicalClaim:
      'Miracle bio-concrete instantly rebuilds collapsed skyscrapers and bridges overnight in seconds with zero steel reinforcement.',
    conceptGroups: [
      ['bio-concrete', 'bioconcrete', 'concrete', 'beton', 'self-healing'],
      ['skyscraper', 'gratte-ciel', 'collapsed', 'effondr', 'overnight', 'instantly', 'seconds', 'miracle', 'zero steel'],
    ],
    keywords: ['miracle', 'bio-concrete', 'instantly', 'rebuilds', 'collapsed', 'skyscrapers', 'bridges', 'overnight', 'seconds'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 9,
    source: 'TU Delft Structural Durability & RILEM Self-Healing Cementitious Materials Report',
    year: '2023',
    explanation:
      'Bacterial calcification seals hairline micro-cracks (typically 0.2–0.8 mm wide) over days to weeks to keep moisture away from rebar—it cannot regenerate collapsed structural columns or replace steel reinforcement.',
  },
  {
    id: 'fab-3dprinting-aerospace',
    referenceCode: 'ARC-FAB-01',
    topic: 'materials-fab',
    polarity: 'true',
    canonicalClaim:
      'Additive manufacturing builds 3D parts layer by layer directly from digital CAD files, enabling complex lightweight aerospace lattices impossible to machine from solid blocks.',
    conceptGroups: [
      ['3d print', 'impression 3d', 'additive', 'corexy', 'extrusion', 'layer'],
      ['cad', 'aerospace', 'aerospatial', 'lattice', 'lightweight', 'leger', 'layer by layer', 'couche'],
    ],
    keywords: ['additive', 'manufacturing', '3d', 'printing', 'layer', 'cad', 'aerospace', 'lattices', 'lightweight'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 93,
    source: 'ISO/ASTM 52900 Additive Manufacturing Standards & ESA/NASA Flight Hardware Reports',
    year: '2024',
    explanation:
      'From high-speed CoreXY desktop polymer extrusion to laser powder-bed metal sintering, layer-by-layer fabrication unlocks internal cooling channels and topology-optimized lattices unattainable via subtractive milling.',
  },
  {
    id: 'fab-3dprinting-organs-myth',
    referenceCode: 'ARC-FAB-02',
    topic: 'materials-fab',
    polarity: 'false',
    canonicalClaim:
      'A cheap plastic home desktop 3D printer can print fully functioning living human hearts and organs in ten minutes.',
    conceptGroups: [
      ['3d print', 'printer', 'imprimante 3d', 'desktop', 'plastic', 'pla'],
      ['heart', 'coeur', 'organ', 'living', 'vivant', 'ten minutes', 'home', 'maison'],
    ],
    keywords: ['cheap', 'plastic', 'home', 'desktop', '3d', 'printer', 'living', 'human', 'hearts', 'organs', 'minutes'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 10,
    source: 'Nature Reviews Bioengineering — Vascularized Bioprinting Bottlenecks',
    year: '2025',
    explanation:
      'While specialized sterile bioprinters fabricate small living tissue patches and scaffolds in research labs, printing full vascularized transplantable solid organs remains an unsolved biomedical frontier—far beyond plastic filament printers.',
  },

  /* ===================== QUANTUM COMPUTING (7 records) ===================== */
  {
    id: 'qc-cryo-15mk',
    referenceCode: 'ARC-QC-01',
    topic: 'quantum',
    polarity: 'true',
    canonicalClaim:
      'Superconducting quantum processors operate near 15 millikelvin inside dilution refrigerators, colder than interstellar space.',
    conceptGroups: [
      ['quantum', 'quantique', 'qubit', 'qubits', 'transmon', 'superconduct', 'supraconduct'],
      ['15', '10', '20', 'millikelvin', 'mk', 'cryo', 'dilution', 'refrigerat', 'refroid', 'colder', 'froid', 'interstellar'],
    ],
    keywords: ['superconducting', 'quantum', '15', 'millikelvin', 'mk', 'dilution', 'refrigerator', 'interstellar', 'colder', 'cryostat', 'qubit'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 93,
    source: 'IBM Quantum / Delft QuTech Cryogenic Engineering Documentation',
    year: '2024',
    explanation:
      'Superconducting transmon qubits are cooled to roughly 10–20 mK inside He-3/He-4 dilution refrigerators—far colder than the 2.7 K cosmic microwave background of interstellar space—to suppress thermal decoherence.',
  },
  {
    id: 'qc-ftl-myth',
    referenceCode: 'ARC-QC-02',
    topic: 'quantum',
    polarity: 'false',
    canonicalClaim:
      'A quantum computer or quantum entanglement can transmit data or messages faster than light.',
    conceptGroups: [
      ['quantum', 'quantique', 'entangl', 'intricat', 'qubit'],
      ['faster', 'ftl', 'superluminal', 'instantaneous', 'instantan', 'vite', 'lumiere', 'light'],
      ['transmit', 'transmet', 'send', 'data', 'donnee', 'message', 'communicat', 'signal', 'information'],
    ],
    keywords: ['quantum', 'entanglement', 'faster', 'light', 'ftl', 'transmits', 'instantaneous', 'breaks', 'physics', 'lumiere', 'intrication'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 8,
    source: 'No-Communication Theorem (Quantum Information Theory)',
    year: '1978',
    explanation:
      'Quantum entanglement produces correlated measurement statistics, never superluminal signaling. The no-communication theorem proves that no classical information can be transmitted faster than light.',
  },
  {
    id: 'qc-surface-code',
    referenceCode: 'ARC-QC-03',
    topic: 'quantum',
    polarity: 'true',
    canonicalClaim:
      'Surface-code quantum error correction combines many noisy physical qubits into a fault-tolerant logical qubit.',
    conceptGroups: [
      ['surface', 'error', 'erreur', 'correct', 'syndrome', 'fault', 'tolerant'],
      ['qubit', 'qubits', 'quantum', 'quantique'],
      ['logical', 'logique', 'physical', 'physique', 'noisy', 'bruit'],
    ],
    keywords: ['surface', 'code', 'error', 'correction', 'physical', 'logical', 'qubit', 'fault', 'tolerant', 'syndrome'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 91,
    source: 'Nature — Below-Threshold Quantum Error Correction Milestones',
    year: '2024',
    explanation:
      'Repeated parity checks in topological surface codes suppress logical error rates exponentially as code distance increases once physical gate error rates drop below threshold.',
  },
  {
    id: 'qc-crypto-myth',
    referenceCode: 'ARC-QC-04',
    topic: 'quantum',
    polarity: 'false',
    canonicalClaim:
      'Quantum computers instantly crack all encryption including AES-256 and post-quantum lattice cryptography in seconds.',
    conceptGroups: [
      ['quantum', 'quantique', 'qubit'],
      ['crack', 'break', 'casse', 'decrypt', 'dechiffr', 'encrypt', 'chiffr', 'cryptograph'],
      ['all', 'tout', 'tous', 'aes', '256', 'lattice', 'post-quantum', 'instant', 'second'],
    ],
    keywords: ['quantum', 'crack', 'all', 'encryption', 'aes', '256', 'post-quantum', 'lattice', 'instantly', 'seconds', 'chiffrement'],
    verdict: 'misleading',
    epistemicTag: 'debunked-myth',
    baseScore: 18,
    source: 'NIST Post-Quantum Cryptography Standards (FIPS 203 / 204 / 205)',
    year: '2024',
    explanation:
      "Shor's algorithm threatens RSA and ECC, not all cryptography. Grover's algorithm only yields a quadratic speedup against symmetric ciphers like AES-256, and NIST-standardized post-quantum lattice algorithms remain resistant.",
  },
  {
    id: 'qc-shor-rsa',
    referenceCode: 'ARC-QC-05',
    topic: 'quantum',
    polarity: 'true',
    canonicalClaim:
      "Shor's quantum algorithm can factor large integers exponentially faster than known classical algorithms, motivating post-quantum cryptography.",
    conceptGroups: [
      ['shor', 'factor', 'factoris', 'rsa', 'ecc'],
      ['quantum', 'quantique', 'algorithm', 'algorithme', 'post-quantum', 'cryptograph', 'chiffr'],
    ],
    keywords: ['shor', 'algorithm', 'factor', 'rsa', 'quantum', 'post-quantum', 'cryptography', 'exponential'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 94,
    source: 'Peter Shor (SIAM Journal on Computing, 1997) & NIST PQC Transition',
    year: '1997',
    explanation:
      "Shor's polynomial-time factoring algorithm is mathematically proven; while breaking 2048-bit RSA requires millions of physical qubits not yet built, it directly motivated NIST's post-quantum cryptography standards.",
  },
  {
    id: 'qc-2040-scale',
    referenceCode: 'ARC-QC-06',
    topic: 'quantum',
    polarity: 'plausible',
    canonicalClaim:
      'Modular cryogenic racks are projected to scale fault-tolerant quantum computers to over 1,000 logical qubits by 2040.',
    conceptGroups: [
      ['quantum', 'quantique', 'qubit', 'qubits'],
      ['2040', '1000', '1,000', 'modular', 'modulaire', 'scale', 'rack', 'interconnect', 'logical', 'fault-tolerant'],
    ],
    keywords: ['modular', 'cryogenic', '2040', '1000', 'logical', 'qubits', 'fault-tolerant', 'scale', 'quantum', 'racks'],
    verdict: 'plausible',
    epistemicTag: 'plausible-extrapolation',
    baseScore: 74,
    source: 'IEEE Quantum Roadmap & Cryo-Interconnect Projections',
    year: '2026',
    explanation:
      'Reaching ~1,000 fault-tolerant logical qubits by 2040 is a plausible engineering extrapolation contingent on cryogenic interconnects and sustained gate-fidelity improvements.',
  },
  {
    id: 'qc-room-temp-hoax',
    referenceCode: 'ARC-QC-07',
    topic: 'quantum',
    polarity: 'false',
    canonicalClaim:
      'A pocket smartphone-sized room-temperature quantum computer replaces all classical data centers with zero cooling.',
    conceptGroups: [
      ['quantum', 'quantique', 'qubit'],
      ['pocket', 'poche', 'smartphone', 'telephone', 'room-temperature', 'ambiante', 'replaces', 'remplace', 'zero', 'cooling'],
    ],
    keywords: ['pocket', 'smartphone', 'room-temperature', 'quantum', 'replaces', 'data', 'centers', 'zero', 'cooling'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 14,
    source: 'Quantum Hardware Systems Engineering Review',
    year: '2025',
    explanation:
      'Quantum processors are specialized co-processors for narrow mathematical workloads, never universal replacements for classical CPUs/GPUs, and fault-tolerant systems require precision control hardware.',
  },

  /* ===================== MEDICAL NANOBOTS & BIO-ENGINEERING (6 records) ===================== */
  {
    id: 'nano-2042-extrapolation',
    referenceCode: 'ARC-BIO-01',
    topic: 'nanomedicine',
    polarity: 'plausible',
    canonicalClaim:
      'Autonomous biodegradable medical nanobots using optical biosensors are projected to deliver targeted cellular repair inside blood vessels by 2042.',
    conceptGroups: [
      ['nanobot', 'nanorobot', 'micro-swimmer', 'microbot', 'nanomedicin'],
      ['blood', 'sang', 'vessel', 'vaisseau', 'cellular', 'cellul', 'repair', 'repar', 'tissue', 'tissu', 'biosensor', 'biodegrad', '2042'],
    ],
    keywords: ['autonomous', 'biodegradable', 'medical', 'nanobots', 'optical', 'biosensors', 'targeted', 'cellular', 'repair', 'blood', 'vessels', '2042'],
    verdict: 'plausible',
    epistemicTag: 'plausible-extrapolation',
    baseScore: 76,
    source: 'Nature Biomedical Engineering & Preclinical Micro-Swimmer Reviews',
    year: '2026',
    explanation:
      'Biodegradable micro-swimmers, DNA-origami drug carriers, and magnetically guided intravascular delivery have been demonstrated in preclinical animal models; autonomous clinical cellular repair by 2042 is a plausible engineering extrapolation.',
  },
  {
    id: 'nano-dna-origami',
    referenceCode: 'ARC-BIO-02',
    topic: 'nanomedicine',
    polarity: 'true',
    canonicalClaim:
      'DNA origami nanostructures and lipid nanoparticles have been demonstrated in labs for targeted drug delivery.',
    conceptGroups: [
      ['dna', 'adn', 'origami', 'lipid', 'lipide', 'nanoparticl', 'nanocarrier'],
      ['drug', 'medicament', 'target', 'cibl', 'deliver', 'therap', 'cell', 'tumor', 'tumeur'],
    ],
    keywords: ['dna', 'origami', 'lipid', 'nanoparticles', 'targeted', 'drug', 'delivery', 'demonstrated', 'clinical'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 91,
    source: 'Nature Biotechnology / Clinical Nanomedicine Compendium',
    year: '2024',
    explanation:
      'Lipid nanoparticles are already clinically approved worldwide (e.g., mRNA delivery), and DNA-origami nanocarriers have achieved stimulus-triggered payload release in peer-reviewed preclinical studies.',
  },
  {
    id: 'nano-immortality-myth',
    referenceCode: 'ARC-BIO-03',
    topic: 'nanomedicine',
    polarity: 'false',
    canonicalClaim:
      'Secret injectable metal nanobots instantly cure all diseases and make humans immortal overnight with 100% guarantee.',
    conceptGroups: [
      ['nanobot', 'nanorobot', 'nanoparticl', 'microchip', 'puce'],
      ['immortal', 'immortel', 'cure', 'gueri', 'all', 'toutes', 'diseases', 'maladies', 'overnight', 'instant', 'secret', 'mind', 'control'],
    ],
    keywords: ['secret', 'injectable', 'metal', 'nanobots', 'instantly', 'cure', 'all', 'diseases', 'immortal', 'overnight', 'guarantee'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 8,
    source: 'WHO / Clinical Nanomedicine Biocompatibility Guidelines',
    year: '2025',
    explanation:
      'Real nanomedicine relies on biodegradable biocompatible carriers tested through rigorous clinical trials—claims of instant panacea cures, mind-control microchips, or overnight immortality are unsupported myths.',
  },
  {
    id: 'bio-crispr-approved',
    referenceCode: 'ARC-BIO-04',
    topic: 'nanomedicine',
    polarity: 'true',
    canonicalClaim:
      'CRISPR-Cas9 gene-editing therapy received regulatory approval for treating sickle cell disease.',
    conceptGroups: [
      ['crispr', 'cas9', 'gene', 'genetique', 'edit'],
      ['sickle', 'drepanocytose', 'approv', 'autoris', 'therap', 'fda', 'ema', 'blood', 'sang'],
    ],
    keywords: ['crispr', 'cas9', 'gene', 'editing', 'therapy', 'approved', 'sickle', 'cell', 'disease', 'fda'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 94,
    source: 'FDA / EMA Approval Record (Casgevy — Exagamglogene Autotemcel)',
    year: '2023',
    explanation:
      'In late 2023 and 2024, regulators in the UK, US (FDA), and EU (EMA) approved the first CRISPR-Cas9 gene-editing therapy (Casgevy) for severe sickle cell disease and beta-thalassemia.',
  },
  {
    id: 'bio-mrna-dna-myth',
    referenceCode: 'ARC-BIO-05',
    topic: 'nanomedicine',
    polarity: 'false',
    canonicalClaim:
      'mRNA vaccines permanently rewrite human chromosomal DNA inside the cell nucleus.',
    conceptGroups: [
      ['mrna', 'arnm', 'vaccin'],
      ['rewrite', 'modifi', 'alter', 'change', 'permanen', 'dna', 'adn', 'genome', 'nucleus', 'noyau'],
    ],
    keywords: ['mrna', 'arnm', 'vaccines', 'rewrite', 'modify', 'human', 'dna', 'permanently', 'genome'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 9,
    source: 'INSERM / CDC / Nature Reviews Immunology',
    year: '2023',
    explanation:
      'mRNA is translated into protein in the cell cytoplasm and degraded within days; it does not enter the cell nucleus and lacks the reverse-transcriptase/integrase machinery to alter chromosomal DNA.',
  },
  {
    id: 'bio-low-reynolds-swim',
    referenceCode: 'ARC-BIO-06',
    topic: 'nanomedicine',
    polarity: 'true',
    canonicalClaim:
      'Microscopic swimmers in blood operate at low Reynolds numbers where viscous forces dominate inertia, favoring helical propulsion.',
    conceptGroups: [
      ['reynolds', 'viscous', 'visqueu', 'helical', 'helicoid', 'flagell', 'propuls'],
      ['micro', 'nano', 'swim', 'nage', 'blood', 'sang', 'bot', 'bacteri'],
    ],
    keywords: ['reynolds', 'viscous', 'inertia', 'helical', 'flagellar', 'propulsion', 'microscopic', 'swimmers', 'blood'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 92,
    source: 'E. M. Purcell (American Journal of Physics — Life at Low Reynolds Number)',
    year: '1977',
    explanation:
      'At micron scales, fluid inertia is negligible compared to viscosity (Purcell Scallop Theorem), which is why biological bacteria and synthetic medical micro-robots use non-reciprocal corkscrew/helical propulsion.',
  },

  /* ===================== NUCLEAR FUSION (7 records) ===================== */
  {
    id: 'fusion-nif-q1',
    referenceCode: 'ARC-FUS-01',
    topic: 'fusion',
    polarity: 'true',
    canonicalClaim:
      'Deuterium-tritium fusion has achieved scientific target energy gain Q>1 in laser ignition experiments at NIF.',
    conceptGroups: [
      ['fusion', 'deuterium', 'tritium', 'ignit'],
      ['nif', 'livermore', 'laser', 'q>1', 'gain', 'target', 'scientific', '2022'],
    ],
    keywords: ['deuterium', 'tritium', 'fusion', 'energy', 'gain', 'q>1', 'ignition', 'nif', 'laser', 'scientific'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 93,
    source: 'Lawrence Livermore National Laboratory (NIF) / Physical Review Letters',
    year: '2022',
    explanation:
      'In December 2022 and subsequent shots, the National Ignition Facility produced more fusion energy than laser energy delivered to the fuel target (Q_target > 1), though net wall-plug plant gain remains a separate engineering hurdle.',
  },
  {
    id: 'fusion-rebco-magnets',
    referenceCode: 'ARC-FUS-02',
    topic: 'fusion',
    polarity: 'true',
    canonicalClaim:
      'High-temperature superconducting REBCO magnets allow more compact tokamak fusion reactors by generating stronger magnetic fields.',
    conceptGroups: [
      ['rebco', 'superconduct', 'supraconduct', 'hts', 'magnet', 'aimant', 'tesla'],
      ['tokamak', 'fusion', 'compact', 'plasma', 'confinement'],
    ],
    keywords: ['high-temperature', 'superconducting', 'rebco', 'magnets', 'compact', 'tokamak', 'fusion', 'magnetic', 'field', 'tesla'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 90,
    source: 'MIT Plasma Science & Fusion Center / IEEE Trans. Applied Superconductivity',
    year: '2024',
    explanation:
      'Fusion power density scales roughly with B⁴. Demonstrating 20-tesla large-bore REBCO coils allows dramatically smaller plasma volumes for comparable confinement performance.',
  },
  {
    id: 'fusion-2044-grid',
    referenceCode: 'ARC-FUS-03',
    topic: 'fusion',
    polarity: 'plausible',
    canonicalClaim:
      'Compact high-field tokamaks are projected to deliver continuous net-electric Q>10 grid power around the mid-2040s.',
    conceptGroups: [
      ['tokamak', 'fusion', 'reactor', 'reacteur'],
      ['2044', '2040', '2040s', 'grid', 'reseau', 'commercial', 'net-electric', 'q>10', 'projected', 'continuous'],
    ],
    keywords: ['compact', 'tokamak', '2044', '2040s', 'net-electric', 'q>10', 'grid', 'power', 'fusion', 'projected', 'commercial'],
    verdict: 'plausible',
    epistemicTag: 'plausible-extrapolation',
    baseScore: 72,
    source: 'ITER / EUROfusion / IAEA World Fusion Outlook',
    year: '2026',
    explanation:
      'Commercial net-electric fusion requires closed tritium breeding (TBR > 1), neutron-resilient first walls, and high availability—a plausible mid-2040s milestone, not yet demonstrated.',
  },
  {
    id: 'fusion-meltdown-myth',
    referenceCode: 'ARC-FUS-04',
    topic: 'fusion',
    polarity: 'false',
    canonicalClaim:
      'A tokamak fusion reactor can suffer a runaway Chernobyl-style chain-reaction meltdown if power is cut.',
    conceptGroups: [
      ['tokamak', 'fusion', 'plasma'],
      ['meltdown', 'fusion du coeur', 'chernobyl', 'tchernobyl', 'chain', 'chaine', 'runaway', 'emballement', 'explod', 'explos'],
    ],
    keywords: ['tokamak', 'fusion', 'meltdown', 'chernobyl', 'chain', 'reaction', 'runaway', 'explosion', 'fission', 'exploser'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 10,
    source: 'IAEA Fusion Safety & Tritium Containment Assessment',
    year: '2024',
    explanation:
      'Magnetic confinement fusion holds only grams of fuel and requires active confinement. Any power failure or perturbation quenches the plasma in milliseconds, making a fission-style runaway meltdown physically impossible.',
  },
  {
    id: 'fusion-tritium-blanket',
    referenceCode: 'ARC-FUS-05',
    topic: 'fusion',
    polarity: 'true',
    canonicalClaim:
      'Lithium breeding blankets capture 14.1 MeV fusion neutrons to produce heat and regenerate tritium fuel.',
    conceptGroups: [
      ['lithium', 'blanket', 'couverture', 'tritium', 'breed', 'tritigen'],
      ['fusion', 'neutron', '14.1', 'mev', 'fuel', 'carburant', 'heat', 'chaleur'],
    ],
    keywords: ['lithium', 'breeding', 'blanket', '14.1', 'mev', 'neutrons', 'tritium', 'fusion', 'fuel', 'heat'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 89,
    source: 'ITER Test Blanket Module Program / Nuclear Fusion Journal',
    year: '2025',
    explanation:
      'Fast 14.1 MeV D-T neutrons react with lithium isotopes inside the breeding blanket to generate thermal energy for electricity and breed fresh tritium to close the fuel cycle.',
  },
  {
    id: 'fusion-free-energy-hoax',
    referenceCode: 'ARC-FUS-06',
    topic: 'fusion',
    polarity: 'false',
    canonicalClaim:
      'A perpetual motion magnet motor generates free infinite electricity with zero input energy.',
    conceptGroups: [
      ['perpetual', 'perpetuel', 'free', 'libre', 'infinite', 'infini', 'zero', 'gratuit'],
      ['energy', 'energie', 'electricity', 'electricite', 'motor', 'moteur', 'magnet', 'aimant', 'motion', 'mouvement'],
    ],
    keywords: ['perpetual', 'motion', 'magnet', 'motor', 'free', 'infinite', 'energy', 'zero', 'input', 'energie', 'libre', 'mouvement', 'perpetuel'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 4,
    source: 'First and Second Laws of Thermodynamics',
    year: '1850',
    explanation:
      'No machine can extract continuous work from static magnets or generate energy from nothing. Perpetual motion devices violate conservation of energy and the second law of thermodynamics.',
  },
  {
    id: 'fusion-cold-fusion-hoax',
    referenceCode: 'ARC-FUS-07',
    topic: 'fusion',
    polarity: 'false',
    canonicalClaim:
      'Secret lab scientists hide a miracle cold fusion battery that works forever and eliminates energy bills overnight.',
    conceptGroups: [
      ['cold', 'froide', 'miracle', 'secret', 'cache', 'complot'],
      ['fusion', 'battery', 'batterie', 'forever', 'infini', 'overnight', 'bills'],
    ],
    keywords: ['secret', 'scientists', 'hide', 'miracle', 'cold', 'fusion', 'battery', 'forever', 'overnight', 'cache', 'complot'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 8,
    source: 'US DOE Low-Energy Nuclear Reactions Reviews & Peer-Reviewed Physics',
    year: '2024',
    explanation:
      'Claims combining conspiracy rhetoric ("scientists hide"), miracle batteries, and unverified room-temperature fusion lack reproducible peer-reviewed calorimetry.',
  },

  /* ===================== DYSON SWARM & SPACE TECH (6 records) ===================== */
  {
    id: 'dyson-nasa-hoax',
    referenceCode: 'ARC-SPC-01',
    topic: 'space',
    polarity: 'false',
    canonicalClaim:
      'NASA secretly built a completed solid Dyson sphere around Proxima Centauri in 2025.',
    conceptGroups: [
      ['dyson', 'sphere', 'swarm', 'essaim'],
      ['nasa', 'secret', 'built', 'construit', 'completed', 'proxima', 'centauri', '2025', 'already', 'deja'],
    ],
    keywords: ['nasa', 'secretly', 'built', 'completed', 'dyson', 'sphere', 'proxima', 'centauri', '2025', 'secret'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 6,
    source: 'NASA Deep Space Missions Ledger & Astronomical Observations',
    year: '2025',
    explanation:
      'Proxima Centauri lies 4.24 light-years away; no human spacecraft has reached another star system, and a rigid solid Dyson sphere is mechanically unstable.',
  },
  {
    id: 'dyson-swarm-vs-shell',
    referenceCode: 'ARC-SPC-02',
    topic: 'space',
    polarity: 'true',
    canonicalClaim:
      'A Dyson swarm of independent orbiting solar collectors is physically more stable than a rigid solid Dyson shell.',
    conceptGroups: [
      ['dyson', 'swarm', 'essaim', 'collector', 'collecteur'],
      ['stable', 'stabilit', 'rigid', 'rigide', 'solid', 'solide', 'shell', 'coque', 'kepler', 'orbit'],
    ],
    keywords: ['dyson', 'swarm', 'independent', 'orbiting', 'collectors', 'stable', 'rigid', 'solid', 'shell', 'keplerian'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 88,
    source: 'Freeman Dyson (Science, 1960) & Orbital Mechanics Stability Analysis',
    year: '1960',
    explanation:
      'Freeman Dyson originally envisioned a swarm of independent orbiting collectors rather than a rigid shell, which would suffer fatal compressive stress and zero net gravitational centering (Shell Theorem).',
  },
  {
    id: 'dyson-2046-speculation',
    referenceCode: 'ARC-SPC-03',
    topic: 'space',
    polarity: 'plausible',
    canonicalClaim:
      'A self-assembling orbital Dyson swarm prototype could beam gigawatts of solar power across the inner solar system by 2046.',
    conceptGroups: [
      ['dyson', 'swarm', 'essaim', 'solar', 'solaire'],
      ['2046', 'prototype', 'gigawatt', 'gw', 'beam', 'faisceau', 'self-assembl', 'orbit'],
    ],
    keywords: ['dyson', 'swarm', 'prototype', '2046', 'gigawatts', 'beaming', 'solar', 'power', 'orbital', 'self-assembling'],
    verdict: 'plausible',
    epistemicTag: 'imaginative-speculation',
    baseScore: 58,
    source: 'ESA SOLARIS & Caltech Space Solar Power Demonstrator Studies',
    year: '2026',
    explanation:
      'Orbital microwave power beaming has been demonstrated at small scales, yet deploying a gigawatt self-assembling heliocentric swarm by 2046 remains visionary long-horizon speculation.',
  },
  {
    id: 'space-solar-beaming',
    referenceCode: 'ARC-SPC-04',
    topic: 'space',
    polarity: 'true',
    canonicalClaim:
      'In 2023, Caltech demonstrated wireless microwave power transmission in orbit aboard the MAPLE space experiment.',
    conceptGroups: [
      ['caltech', 'maple', 'sspd', 'microwave', 'micro-onde', 'wireless', 'sans fil'],
      ['orbit', 'orbite', 'space', 'espace', 'power', 'energie', 'transmission', '2023', 'solar'],
    ],
    keywords: ['2023', 'caltech', 'wireless', 'microwave', 'power', 'transmission', 'orbit', 'maple', 'space', 'solar'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 92,
    source: 'Caltech Space Solar Power Project (SSPD-1 / MAPLE)',
    year: '2023',
    explanation:
      'Caltech’s MAPLE array aboard SSPD-1 successfully transmitted detectable wireless microwave power in space and steered a beam toward Earth receivers in 2023.',
  },
  {
    id: 'space-moon-landing-myth',
    referenceCode: 'ARC-SPC-05',
    topic: 'space',
    polarity: 'false',
    canonicalClaim:
      'The Apollo Moon landings were faked in a film studio and humans never walked on the Moon.',
    conceptGroups: [
      ['apollo', 'moon', 'lune', 'lunar', 'lunaire'],
      ['fake', 'faux', 'hoax', 'studio', 'truqu', 'never', 'jamais', 'complot'],
    ],
    keywords: ['apollo', 'moon', 'landing', 'faked', 'studio', 'hoax', 'never', 'lune'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 5,
    source: 'NASA LRO / JAXA Kaguya / ISRO Chandrayaan Independent Imagery & Lunar Laser Retroreflectors',
    year: '1969',
    explanation:
      'Apollo landing sites, rover tracks, and descent stages have been independently imaged by multiple nations (US, Japan, India, China), and 382 kg of lunar samples plus laser retroreflectors provide direct physical proof.',
  },
  {
    id: 'space-jwst-infrared',
    referenceCode: 'ARC-SPC-06',
    topic: 'space',
    polarity: 'true',
    canonicalClaim:
      'The James Webb Space Telescope orbits the Sun-Earth L2 Lagrange point and observes the early universe primarily in infrared light.',
    conceptGroups: [
      ['jwst', 'james webb', 'webb', 'telescope'],
      ['l2', 'lagrange', 'infrared', 'infrarouge', 'early', 'universe', 'univers', 'sunshield'],
    ],
    keywords: ['james', 'webb', 'jwst', 'telescope', 'l2', 'lagrange', 'infrared', 'universe'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 95,
    source: 'NASA / ESA / CSA James Webb Space Telescope Mission Archive',
    year: '2022',
    explanation:
      'JWST operates in a halo orbit around Sun-Earth L2 (~1.5 million km from Earth), using a five-layer sunshield to keep its infrared instruments cryogenic for observing high-redshift galaxies and exoplanet atmospheres.',
  },

  /* ===================== GENERAL SCIENCE, PHYSICS & TECH MYTHS (6 records) ===================== */
  {
    id: 'fact-c-speed-limit',
    referenceCode: 'ARC-PHY-01',
    topic: 'general-science',
    polarity: 'true',
    canonicalClaim:
      'The speed of light in vacuum is exactly 299,792,458 meters per second and sets the causal limit for information transfer.',
    conceptGroups: [
      ['speed', 'vitesse', '299792458', '299,792,458', 'light', 'lumiere'],
      ['vacuum', 'vide', 'limit', 'limite', 'causal', 'relativit', 'm/s', 'meters'],
    ],
    keywords: ['speed', 'light', 'vacuum', '299792458', 'meters', 'second', 'causal', 'limit', 'information', 'relativity'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 96,
    source: 'BIPM International System of Units (SI) & Special Relativity',
    year: '1983',
    explanation:
      'The SI meter is defined directly from the exact vacuum speed of light c = 299,792,458 m/s, which establishes the upper causal speed limit for energy and information transfer.',
  },
  {
    id: 'myth-5g-ionizing',
    referenceCode: 'ARC-PHY-02',
    topic: 'general-science',
    polarity: 'false',
    canonicalClaim:
      '5G mobile radio waves are ionizing radiation that breaks human DNA and spreads viruses.',
    conceptGroups: [
      ['5g', 'mobile', 'radio', 'antenn', 'wifi', 'wi-fi'],
      ['ioniz', 'ionisan', 'dna', 'adn', 'virus', 'covid', 'cancer', 'breaks'],
    ],
    keywords: ['5g', 'radio', 'ionizing', 'radiation', 'dna', 'viruses', 'covid'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 7,
    source: 'WHO / ICNIRP Electromagnetic Spectrum Safety Guidelines',
    year: '2024',
    explanation:
      '5G uses non-ionizing radiofrequency photons with energies millions of times too weak to break chemical bonds or ionize DNA, and electromagnetic waves cannot transmit biological viruses.',
  },
  {
    id: 'fact-lk99-debunked',
    referenceCode: 'ARC-PHY-03',
    topic: 'general-science',
    polarity: 'false',
    canonicalClaim:
      'LK-99 was confirmed as a room-temperature ambient-pressure superconductor powering commercial levitating trains.',
    conceptGroups: [
      ['lk-99', 'lk99', 'superconduct', 'supraconduct'],
      ['room-temperature', 'ambiante', 'ambient', 'confirmed', 'confirm', 'levitat', 'train'],
    ],
    keywords: ['lk-99', 'lk99', 'room-temperature', 'ambient', 'superconductor', 'confirmed', 'levitating'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 12,
    source: 'Nature / Max Planck Institute / Chinese Academy of Sciences Replication Studies',
    year: '2023',
    explanation:
      'Independent replications worldwide found that LK-99 is an insulator/ferromagnet whose partial levitation and resistivity drop stemmed from copper sulfide (Cu₂S) impurities rather than superconductivity.',
  },
  {
    id: 'fact-solar-cost-drop',
    referenceCode: 'ARC-PHY-04',
    topic: 'general-science',
    polarity: 'true',
    canonicalClaim:
      'Utility-scale solar photovoltaic electricity costs fell by more than 80 percent between 2010 and 2023.',
    conceptGroups: [
      ['solar', 'solaire', 'photovoltaic', 'photovoltaique', 'pv'],
      ['cost', 'cout', 'prix', 'price', 'fell', 'baisse', 'drop', '80', '85', '90', '2010', '2023'],
    ],
    keywords: ['solar', 'photovoltaic', 'electricity', 'costs', 'fell', '80', 'percent', '2010', '2023', 'irena'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 93,
    source: 'IRENA Renewable Power Generation Costs Report & IEA World Energy Outlook',
    year: '2024',
    explanation:
      'According to IRENA and IEA data, global weighted-average utility-scale solar PV levelized costs dropped by ~89% between 2010 and 2023 thanks to manufacturing scale and cell efficiency gains.',
  },
  {
    id: 'fact-brain-10-percent-myth',
    referenceCode: 'ARC-PHY-05',
    topic: 'general-science',
    polarity: 'false',
    canonicalClaim:
      'Humans only use 10 percent of their brains and unlocking the remaining 90 percent grants telekinesis.',
    conceptGroups: [
      ['brain', 'cerveau', 'neuro'],
      ['10', 'ten', 'dix', 'percent', 'pourcent', '90', 'telekinesis', 'telepath', 'unlock'],
    ],
    keywords: ['humans', '10', 'percent', 'brain', 'cerveau', '90', 'telekinesis', 'unlock'],
    verdict: 'intox',
    epistemicTag: 'debunked-myth',
    baseScore: 6,
    source: 'fMRI & PET Neuroimaging Consensus (Nature Reviews Neuroscience)',
    year: '2020',
    explanation:
      'Functional MRI and PET imaging confirm that virtually all brain regions are active across normal daily tasks and sleep, consuming ~20% of the body’s metabolic energy.',
  },
  {
    id: 'fact-earth-climate-co2',
    referenceCode: 'ARC-PHY-06',
    topic: 'general-science',
    polarity: 'true',
    canonicalClaim:
      'Atmospheric carbon dioxide absorbs outgoing infrared radiation, driving measurable global warming confirmed by IPCC assessments.',
    conceptGroups: [
      ['co2', 'carbon', 'carbone', 'greenhouse', 'effet de serre'],
      ['infrared', 'infrarouge', 'warming', 'rechauffement', 'climate', 'climat', 'ipcc', 'giec', 'absorbs'],
    ],
    keywords: ['carbon', 'dioxide', 'co2', 'infrared', 'greenhouse', 'global', 'warming', 'ipcc', 'climate'],
    verdict: 'verified',
    epistemicTag: 'established-science',
    baseScore: 96,
    source: 'IPCC Sixth Assessment Report (AR6) & Tyndall/Arrhenius Radiative Physics',
    year: '2023',
    explanation:
      'Radiative transfer physics—confirmed by satellite spectroscopy and surface stations—demonstrates that rising greenhouse gas concentrations trap outgoing longwave infrared radiation.',
  },
];

export interface SampleClaimChip {
  id: string;
  label: string;
  category: 'verified' | 'forecast' | 'intox';
  claim: string;
}

export const SAMPLE_CLAIM_CHIPS: SampleClaimChip[] = [
  {
    id: 'chip-bioconcrete-fact',
    label: '2015 Bio-Concrete Calcification (Verified Fact)',
    category: 'verified',
    claim:
      'Self-healing bio-concrete developed at TU Delft embeds dormant Bacillus bacteria and calcium lactate that precipitate sealing limestone when cracks admit rainwater.',
  },
  {
    id: 'chip-bci-myth',
    label: '2024 Neural Chip Mind-Control (Viral Myth)',
    category: 'intox',
    claim:
      'SHOCKING!! Commercial neural chips secretly read all human thoughts from space satellites and remotely hijack minds with 100% mind-control!!!',
  },
  {
    id: 'chip-cryo',
    label: '2040 15 mK Qubits (Verified Fact)',
    category: 'verified',
    claim:
      'Superconducting quantum processors operate near 15 millikelvin inside dilution refrigerators, colder than interstellar space.',
  },
  {
    id: 'chip-nanobots-2042',
    label: '2042 Medical Nanobots (Extrapolation)',
    category: 'forecast',
    claim:
      'Autonomous biodegradable medical nanobots using optical biosensors are projected to deliver targeted cellular repair inside blood vessels by 2042.',
  },
  {
    id: 'chip-ftl-intox',
    label: 'FTL Quantum Myth (Sci-Fi Intox)',
    category: 'intox',
    claim:
      'A single 2040 quantum computer breaks physics and transmits data faster than light using quantum entanglement!',
  },
  {
    id: 'chip-perpetual-intox',
    label: 'Free Energy Motor (Viral Fake News)',
    category: 'intox',
    claim:
      'SHOCKING!! Secret scientists hide a perpetual motion magnet motor that generates 100% free infinite electricity with zero input!!!',
  },
];
