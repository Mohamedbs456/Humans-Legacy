import { FACT_DATABASE } from '../../data/factDatabase';
import type {
  ArchiveMatchDetail,
  FactAnalysisResult,
  FactBreakdownCriterion,
  FactEntry,
  FactHighlightTrigger,
  FactInlineSpan,
  FactVerdict,
  ScientificStatus,
} from '../../types/museum';

/** Transparent fixed weights summing strictly to 1.00 */
export const METRIC_WEIGHTS = {
  consensus: 0.4,
  evidence: 0.25,
  sensationalism: 0.2,
  consistency: 0.15,
} as const;

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'that',
  'with',
  'this',
  'from',
  'into',
  'have',
  'been',
  'are',
  'was',
  'were',
  'will',
  'can',
  'les',
  'des',
  'une',
  'pour',
  'dans',
  'avec',
  'sur',
  'par',
  'est',
  'sont',
  'que',
  'qui',
  'plus',
]);

/** Explicit predicate-level negation detection (English & French). */
const NEGATION_PATTERN =
  /\b(cannot|can't|cant|do\s+not|does\s+not|doesn't|doesnt|don't|dont|will\s+not|won't|wont|is\s+not|are\s+not|isn't|aren't|was\s+not|were\s+not|wasn't|not\s+true|not\s+possible|impossible\s+to|never\s+(?:causes?|suffers?|transmits?|breaks?|rewrites?|works?|walked)|false\s+that|myth\s+that|debunked|unable\s+to|ne\s+[a-z']+\s+pas|n'est\s+pas|n'ont\s+pas|ne\s+sont\s+pas|ne\s+peut\s+pas|ne\s+peuvent\s+pas|impossible\s+de|jamais\s+eu|ne\s+modifi[a-z]*\s+pas)\b/i;

const SENSATIONALIST_PATTERNS: Array<{
  pattern: RegExp;
  label: string;
  penalty: number;
}> = [
  {
    pattern: /\b100%\s*(proven|guaranteed|guarantee|free|true|garanti)/gi,
    label: 'Absolute 100% guarantee / clickbait',
    penalty: 28,
  },
  {
    pattern:
      /\b(secretly|secret\s+scientists|secret\s+injectable|they\s+don'?t\s+want\s+you\s+to\s+know|cach[eé]\s+par|complot)\b/gi,
    label: 'Conspiracy / hidden-truth framing',
    penalty: 32,
  },
  {
    pattern:
      /\b(shocking|miracle|unbelievable|mind-?blowing|incroyable|choquant|urgent)\b/gi,
    label: 'Sensationalist emotional trigger',
    penalty: 22,
  },
  {
    pattern:
      /\b(free\s+infinite|infinite\s+energy|[eé]nergie\s+libre|zero\s+input|immortal\s+overnight)\b/gi,
    label: 'Unverified miracle / free-energy buzzword',
    penalty: 34,
  },
  {
    pattern:
      /\b(instantly\s+cures?|overnight|forever|jamais\s+vu|r[eé]volution\s+totale|all\s+diseases)\b/gi,
    label: 'Hyperbolic absolute claim',
    penalty: 20,
  },
];

const IMPOSSIBLE_PHYSICS_PATTERNS: Array<{
  pattern: RegExp;
  label: string;
  penalty: number;
}> = [
  {
    pattern: /\b(perpetual\s+motion|mouvement\s+perp[eé]tuel)\b/gi,
    label: 'Violates 1st & 2nd Laws of Thermodynamics',
    penalty: 75,
  },
  {
    pattern:
      /\b(faster\s+than\s+light|superluminal|plus\s+vite\s+que\s+la\s+lumi[eè]re)\b/gi,
    label: 'Violates relativistic causality / No-Communication Theorem',
    penalty: 70,
  },
  {
    pattern:
      /\b(breaks\s+physics|violates\s+thermodynamics|defies\s+gravity|free\s+infinite\s+electricity)\b/gi,
    label: 'Claims violation of physical conservation laws',
    penalty: 65,
  },
  {
    pattern: /\b(always|100%\s+impossible|zero\s+cooling|zero\s+input)\b/gi,
    label: 'Unfalsifiable absolute quantitative claim',
    penalty: 24,
  },
];

const EVIDENCE_PATTERNS: Array<{
  pattern: RegExp;
  label: string;
  bonus: number;
}> = [
  {
    pattern:
      /\b\d+(?:[.,]\d+)?\s*(millikelvin|mK|K|MW|GW|kW|eV|MeV|GeV|Tesla|AU|ms|ns|mbar|W\/m²|W\/m2|m\/s|µm|nm|nM|percent|%)\b|\bQ\s*[>=]\s*\d+/gi,
    label: 'Quantitative physical unit / SI metric',
    bonus: 28,
  },
  {
    pattern:
      /\b(CERN|ITER|NIF|ESA|NASA|MIT|CNRS|NIST|IAEA|Caltech|BIPM|IEEE|WHO|FDA|EMA|IPCC|IRENA|INSERM|CDC|Nature|Science|Physical\s+Review|arXiv|EUROfusion|QuTech|TU\s+Delft|BrainGate|Stanford|UCSF|ISO\/ASTM)\b/gi,
    label: 'Named scientific institution or peer-reviewed venue',
    bonus: 24,
  },
  {
    pattern:
      /\b(projected|demonstrated|experimental|theoretical|plausible|prototype|biodegradable|optical\s+biosensors|dilution\s+refrigerators?|superconducting|preclinical|peer-reviewed|Transformer|self-attention|Bacillus|calcium\s+lactate|limestone|CaCO3|motor-cortex|additive\s+manufacturing|selon|exp[eé]rimental|th[eé]orique)\b/gi,
    label: 'Calibrated scientific terminology / epistemic hedging',
    bonus: 20,
  },
  {
    pattern: /\b(19[5-9]\d|20[0-4]\d)\b/g,
    label: 'Specific historical or forecast timeline',
    bonus: 12,
  },
];

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9>./\-\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(raw: string): string[] {
  const norm = normalizeText(raw);
  return norm
    .split(/[\s/]+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));
}

function hasNegation(raw: string): boolean {
  return NEGATION_PATTERN.test(normalizeText(raw));
}

/**
 * Checks whether a normalized input satisfies a concept group via prefix/stem or phrase match.
 * Returns the first matched surface cue if hit, otherwise null.
 */
function matchConceptGroup(
  normText: string,
  tokens: string[],
  group: string[],
): string | null {
  for (const cue of group) {
    const normCue = normalizeText(cue);
    if (normCue.includes(' ')) {
      if (normText.includes(normCue)) return cue;
    } else if (normCue.length <= 3) {
      if (tokens.includes(normCue)) return cue;
    } else {
      if (tokens.some((t) => t === normCue || t.startsWith(normCue))) {
        return cue;
      }
    }
  }
  return null;
}

interface ArchiveLookupOutcome {
  bestMatch: ArchiveMatchDetail | null;
  relatedEntries: FactEntry[];
}

/**
 * Rigorous Concept-Group + Lexical Similarity + Polarity archive verification.
 * Requires matching >= 2 distinct concept groups (or all groups if entry has 2)
 * so single-word overlap (e.g. just "quantum") never produces a false match.
 */
function crossReferenceArchive(input: string): ArchiveLookupOutcome {
  const normInput = normalizeText(input);
  const tokens = tokenize(input);
  const uniqueTokens = new Set(tokens);

  if (uniqueTokens.size < 2) {
    return { bestMatch: null, relatedEntries: [] };
  }

  const inputNegated = hasNegation(input);

  let best: ArchiveMatchDetail | null = null;
  let bestRankScore = 0;

  const partialCandidates: Array<{ entry: FactEntry; score: number }> = [];

  for (const entry of FACT_DATABASE) {
    const matchedConcepts: string[] = [];
    for (const group of entry.conceptGroups) {
      const hit = matchConceptGroup(normInput, tokens, group);
      if (hit) matchedConcepts.push(hit);
    }

    const groupCoverage =
      entry.conceptGroups.length > 0
        ? matchedConcepts.length / entry.conceptGroups.length
        : 0;

    // Secondary lexical overlap against canonical claim & keywords
    const kwStems = entry.keywords.map((k) => normalizeText(k));
    let kwHits = 0;
    for (const kw of kwStems) {
      if (
        tokens.some(
          (t) => t === kw || (kw.length >= 4 && t.startsWith(kw.slice(0, 5))),
        )
      ) {
        kwHits += 1;
      }
    }
    const kwRecall = kwStems.length > 0 ? kwHits / Math.min(kwStems.length, 6) : 0;

    const combined = Math.min(1, groupCoverage * 0.7 + kwRecall * 0.45);

    if (matchedConcepts.length >= 1) {
      partialCandidates.push({ entry, score: combined });
    }

    // Strict verification gate: must hit at least 2 distinct concept groups!
    const meetsConceptGate =
      matchedConcepts.length >= 2 &&
      (groupCoverage >= 0.66 || matchedConcepts.length === entry.conceptGroups.length);

    if (meetsConceptGate && combined > bestRankScore) {
      const canonicalNegated = hasNegation(entry.canonicalClaim);
      const userInvertsCanonical = inputNegated !== canonicalNegated;

      // Determine whether the user's claim AGREES with scientific truth or CONTRADICTS it
      let polarityRelation: 'agrees' | 'contradicts';
      if (entry.polarity === 'false') {
        // Canonical entry is a debunked myth: agreeing with myth contradicts reality; negating myth agrees with reality!
        polarityRelation = userInvertsCanonical ? 'agrees' : 'contradicts';
      } else {
        // Canonical entry is true or plausible: negating it contradicts the archive!
        polarityRelation = userInvertsCanonical ? 'contradicts' : 'agrees';
      }

      bestRankScore = combined;
      best = {
        entry,
        similarity: combined,
        matchedConcepts,
        polarityRelation,
      };
    }
  }

  const relatedEntries = partialCandidates
    .filter((c) => c.entry.id !== best?.entry.id)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((c) => c.entry);

  return { bestMatch: best, relatedEntries };
}

function collectSpans(
  input: string,
  pattern: RegExp,
  kind: 'evidence' | 'red-flag',
  reason: string,
): FactInlineSpan[] {
  const flags = pattern.flags.includes('g')
    ? pattern.flags
    : `${pattern.flags}g`;
  const re = new RegExp(pattern.source, flags);
  const spans: FactInlineSpan[] = [];
  let match: RegExpExecArray | null = re.exec(input);
  while (match !== null) {
    if (match[0].length > 0) {
      spans.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        kind,
        reason,
      });
    }
    match = re.exec(input);
  }
  return spans;
}

function resolveInlineSpans(spans: FactInlineSpan[]): FactInlineSpan[] {
  const sorted = [...spans].sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    if (a.kind !== b.kind) return a.kind === 'red-flag' ? -1 : 1;
    return b.end - b.start - (a.end - a.start);
  });

  const resolved: FactInlineSpan[] = [];
  let lastEnd = -1;
  for (const span of sorted) {
    if (span.start >= lastEnd) {
      resolved.push(span);
      lastEnd = span.end;
    }
  }
  return resolved;
}

function verdictFromScore(score: number): { verdict: FactVerdict; label: string } {
  if (score >= 78) return { verdict: 'verified', label: 'Verified Science' };
  if (score >= 56) return { verdict: 'plausible', label: 'Plausible / Extrapolation' };
  if (score >= 40) return { verdict: 'unverified', label: 'Unverified / Not in Archive' };
  if (score >= 24) return { verdict: 'misleading', label: 'Misleading / Exaggerated' };
  return { verdict: 'intox', label: 'Intox / Debunked' };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Pure, deterministic scientific claim verification engine for Défi #1 ("Info ou intox ?").
 * Verifies claims against the Humans Legacy 40-record Scientific Archive using
 * concept-group alignment + negation polarity detection + transparent 4-metric weights.
 */
export function analyzeClaim(rawInput: string): FactAnalysisResult {
  const input = rawInput.trim();
  const highlightedTriggers: FactHighlightTrigger[] = [];
  const rawSpans: FactInlineSpan[] = [];

  if (input.length < 12) {
    return {
      input,
      score: 50,
      rawWeightedScore: 50,
      formulaSummary:
        'Insufficient context (<12 chars) — enter a complete scientific claim to verify.',
      verdict: 'unverified',
      verdictLabel: 'Insufficient Context',
      epistemicTag: 'imaginative-speculation',
      archiveStatus: 'not-in-archive',
      breakdown: [
        {
          id: 'length-check',
          name: 'Claim Specificity',
          weight: 1,
          subScore: 50,
          weightedContribution: 50,
          delta: 0,
          status: 'warning',
          detail:
            'Enter a full sentence or scientific assertion (at least 12 characters) for reliable archive verification.',
        },
      ],
      highlightedTriggers: [],
      inlineSpans: [],
      relatedArchiveEntries: [],
      explanation: `This input is too short to cross-reference against the ${FACT_DATABASE.length}-record Museum Archive or evaluate physical & rhetorical cues.`,
      criticalThinkingTips: [
        'State a complete claim (subject + assertion), e.g., "Tokamak fusion reactors cannot have a Chernobyl meltdown."',
        `Browse the Verified Archive tab to inspect all ${FACT_DATABASE.length} cited scientific records.`,
      ],
    };
  }

  /* --- M1: Scientific Consensus & Museum Archive Verification (Weight 40%) --- */
  const { bestMatch, relatedEntries } = crossReferenceArchive(input);
  const inputNegated = hasNegation(input);

  const isVerifiedMythRefutation =
    bestMatch !== null &&
    bestMatch.entry.polarity === 'false' &&
    bestMatch.polarityRelation === 'agrees';

  const isContradictingArchive =
    bestMatch !== null && bestMatch.polarityRelation === 'contradicts';

  let m1SubScore = 50; // Neutral unarchived baseline
  if (bestMatch) {
    if (isVerifiedMythRefutation) {
      // User accurately states a debunked myth is false/impossible -> high consensus!
      m1SubScore = 92;
    } else if (isContradictingArchive) {
      // User repeats a debunked myth OR negates a verified fact
      m1SubScore =
        bestMatch.entry.polarity === 'false'
          ? bestMatch.entry.baseScore
          : 14;
    } else {
      // User agrees with a true or plausible archive entry
      m1SubScore = bestMatch.entry.baseScore;
    }

    highlightedTriggers.push({
      phrase: `${bestMatch.entry.referenceCode}: ${bestMatch.entry.source} (${bestMatch.entry.year})`,
      kind: isContradictingArchive ? 'red-flag' : 'evidence',
    });
  }
  const m1Weighted = round1(m1SubScore * METRIC_WEIGHTS.consensus);

  /* --- M2: Evidence & Source Precision (Weight 25%) --- */
  let m2Raw = 32;
  const evidenceHits: string[] = [];

  for (const rule of EVIDENCE_PATTERNS) {
    const spans = collectSpans(input, rule.pattern, 'evidence', rule.label);
    if (spans.length > 0) {
      m2Raw += rule.bonus;
      evidenceHits.push(`${rule.label} ("${spans[0].text}")`);
      if (!isContradictingArchive) {
        rawSpans.push(...spans);
        highlightedTriggers.push({ phrase: spans[0].text, kind: 'evidence' });
      }
    }
  }
  // If the claim directly matches a verified archive record via concepts, reward conceptual specificity
  if (bestMatch && !isContradictingArchive) {
    m2Raw += 18;
  }

  const m2SubScore = isContradictingArchive
    ? Math.min(25, Math.round(m2Raw * 0.25))
    : Math.max(0, Math.min(100, m2Raw));
  const m2Weighted = round1(m2SubScore * METRIC_WEIGHTS.evidence);

  /* --- M3: Sensationalism / Clickbait Penalty -> Integrity Score (Weight 20%) --- */
  let sensationalPenalty = 0;
  const sensationalHits: string[] = [];

  for (const rule of SENSATIONALIST_PATTERNS) {
    const spans = collectSpans(input, rule.pattern, 'red-flag', rule.label);
    if (spans.length > 0) {
      sensationalPenalty += rule.penalty;
      sensationalHits.push(rule.label);
      rawSpans.push(...spans);
      highlightedTriggers.push({ phrase: spans[0].text, kind: 'red-flag' });
    }
  }

  const allCapsSpans = collectSpans(
    input,
    /\b[A-Z]{5,}\b/g,
    'red-flag',
    'ALL-CAPS sensationalist emphasis',
  ).filter(
    (s) =>
      !/^(CERN|ITER|NASA|CNRS|NIST|IAEA|BIPM|IEEE|IPCC|IRENA|INSERM|CRISPR|REBCO|MAPLE|SSPD|SOLARIS)$/.test(
        s.text,
      ),
  );
  if (allCapsSpans.length > 0) {
    sensationalPenalty += Math.min(28, allCapsSpans.length * 14);
    sensationalHits.push('Excessive ALL-CAPS emphasis');
    rawSpans.push(...allCapsSpans);
    highlightedTriggers.push({ phrase: allCapsSpans[0].text, kind: 'red-flag' });
  }

  const punctSpans = collectSpans(
    input,
    /[!?]{2,}/g,
    'red-flag',
    'Repeated exclamation/question clickbait punctuation',
  );
  if (punctSpans.length > 0) {
    sensationalPenalty += 18;
    sensationalHits.push('Multiple exclamation/question marks');
    rawSpans.push(...punctSpans);
    highlightedTriggers.push({ phrase: punctSpans[0].text, kind: 'red-flag' });
  }

  const m3SubScore = Math.max(0, 100 - sensationalPenalty);
  const m3Weighted = round1(m3SubScore * METRIC_WEIGHTS.sensationalism);

  /* --- M4: Logical & Quantitative Consistency (Weight 15%) --- */
  let consistencyPenalty = 0;
  const consistencyHits: string[] = [];
  let hasHardPhysicsViolation = false;

  // Only penalize impossible-physics phrases when asserted positively (not when the user correctly states they are impossible!)
  if (!isVerifiedMythRefutation && !inputNegated) {
    for (const rule of IMPOSSIBLE_PHYSICS_PATTERNS) {
      const spans = collectSpans(input, rule.pattern, 'red-flag', rule.label);
      if (spans.length > 0) {
        consistencyPenalty += rule.penalty;
        consistencyHits.push(rule.label);
        if (rule.penalty >= 65) hasHardPhysicsViolation = true;
        rawSpans.push(...spans);
        highlightedTriggers.push({ phrase: spans[0].text, kind: 'red-flag' });
      }
    }
  } else if (isContradictingArchive) {
    consistencyPenalty += 55;
    consistencyHits.push(
      `Negates verified archive record ${bestMatch.entry.referenceCode}`,
    );
  }

  const m4SubScore = Math.max(0, 100 - consistencyPenalty);
  const m4Weighted = round1(m4SubScore * METRIC_WEIGHTS.consistency);

  /* --- Final Weighted Formula & Honest Epistemic Guardrails --- */
  const rawWeightedScore = round1(
    m1Weighted + m2Weighted + m3Weighted + m4Weighted,
  );
  let finalScore = Math.max(0, Math.min(100, Math.round(rawWeightedScore)));
  let capAppliedNote: string | undefined;

  if (isContradictingArchive) {
    const cap =
      bestMatch.entry.polarity === 'false'
        ? Math.min(26, bestMatch.entry.baseScore + 12)
        : 24;
    if (finalScore > cap) {
      capAppliedNote = `Archive contradiction guardrail capped final reliability at ${cap}% (raw weighted sum: ${rawWeightedScore}%) because this claim contradicts verified record ${bestMatch.entry.referenceCode}.`;
      finalScore = cap;
    }
  } else if (hasHardPhysicsViolation && finalScore > 25) {
    capAppliedNote = `Physical-law guardrail capped final reliability at 25% (raw weighted sum: ${rawWeightedScore}%) due to a direct contradiction with conservation of energy or relativistic causality.`;
    finalScore = 25;
  } else if (!bestMatch && finalScore > 64) {
    // HONESTY GUARDRAIL: never falsely label an unarchived claim as "Verified Science"
    capAppliedNote = `Not indexed in the ${FACT_DATABASE.length}-record Museum Archive — reliability capped at 64% (raw heuristic sum: ${rawWeightedScore}%) to avoid false certainty without a primary archive source.`;
    finalScore = 64;
  }

  const formulaSummary = `${METRIC_WEIGHTS.consensus}×${m1SubScore} + ${METRIC_WEIGHTS.evidence}×${m2SubScore} + ${METRIC_WEIGHTS.sensationalism}×${m3SubScore} + ${METRIC_WEIGHTS.consistency}×${m4SubScore} = ${rawWeightedScore}%`;

  const archiveStatus: FactAnalysisResult['archiveStatus'] = !bestMatch
    ? 'not-in-archive'
    : isContradictingArchive
      ? 'contradicts-archive'
      : 'verified-match';

  const breakdown: FactBreakdownCriterion[] = [
    {
      id: 'archive-match',
      name: 'Scientific Consensus & Museum Archive',
      weight: METRIC_WEIGHTS.consensus,
      subScore: m1SubScore,
      weightedContribution: m1Weighted,
      delta: m1SubScore - 50,
      status:
        m1SubScore >= 75
          ? 'positive'
          : m1SubScore >= 50
            ? 'neutral'
            : 'negative',
      detail: bestMatch
        ? isVerifiedMythRefutation
          ? `Matched ${bestMatch.entry.referenceCode} (${bestMatch.matchedConcepts.join(' + ')}) — your statement accurately refutes a debunked myth (${bestMatch.entry.source}, ${bestMatch.entry.year}).`
          : isContradictingArchive
            ? `Contradicts ${bestMatch.entry.referenceCode} (${bestMatch.matchedConcepts.join(' + ')}) — Source: ${bestMatch.entry.source} (${bestMatch.entry.year}).`
            : `Verified against ${bestMatch.entry.referenceCode} (${bestMatch.matchedConcepts.join(' + ')}, ${Math.round(bestMatch.similarity * 100)}% concept match) — ${bestMatch.entry.source} (${bestMatch.entry.year}).`
        : `Not found in the ${FACT_DATABASE.length}-record Museum Archive (requires matching at least 2 core scientific concepts). Neutral baseline (50/100) applied.`,
    },
    {
      id: 'evidence-cues',
      name: 'Evidence & Source Precision',
      weight: METRIC_WEIGHTS.evidence,
      subScore: m2SubScore,
      weightedContribution: m2Weighted,
      delta: m2SubScore - 32,
      status:
        m2SubScore >= 65
          ? 'positive'
          : isContradictingArchive
            ? 'warning'
            : 'neutral',
      detail:
        evidenceHits.length === 0
          ? bestMatch && !isContradictingArchive
            ? 'Matched verified conceptual terminology in the museum archive.'
            : 'No SI physical units, named research institutions, or calibrated qualifiers detected.'
          : isContradictingArchive
            ? `Found technical tokens (${evidenceHits.join(', ')}), discounted because the assertion contradicts archive records.`
            : `Detected verifiable cues: ${evidenceHits.join('; ')}.`,
    },
    {
      id: 'sensationalism',
      name: 'Sensationalism / Clickbait Penalty',
      weight: METRIC_WEIGHTS.sensationalism,
      subScore: m3SubScore,
      weightedContribution: m3Weighted,
      delta: -Math.min(100, sensationalPenalty),
      status: sensationalPenalty === 0 ? 'positive' : 'negative',
      detail:
        sensationalHits.length === 0
          ? 'Penalty: 0 pts — neutral, non-sensationalist phrasing with no clickbait or conspiracy markers.'
          : `Penalty: -${Math.min(100, sensationalPenalty)} pts — flagged: ${sensationalHits.join('; ')}.`,
    },
    {
      id: 'physics-check',
      name: 'Logical & Quantitative Consistency',
      weight: METRIC_WEIGHTS.consistency,
      subScore: m4SubScore,
      weightedContribution: m4Weighted,
      delta: -Math.min(100, consistencyPenalty),
      status: consistencyHits.length === 0 ? 'positive' : 'negative',
      detail:
        consistencyHits.length === 0
          ? 'Consistent with thermodynamic conservation laws, relativistic causality, and archive polarity.'
          : `Inconsistencies detected: ${consistencyHits.join('; ')}.`,
    },
  ];

  // Resolve final verdict & epistemic tag honestly
  let verdict: FactVerdict;
  let verdictLabel: string;
  let epistemicTag: ScientificStatus | 'debunked-myth';

  if (isVerifiedMythRefutation) {
    verdict = 'verified';
    verdictLabel = 'Verified Science (Refutes Myth)';
    epistemicTag = 'established-science';
  } else if (isContradictingArchive) {
    verdict = bestMatch.entry.verdict === 'misleading' ? 'misleading' : 'intox';
    verdictLabel =
      bestMatch.entry.polarity === 'false'
        ? 'Intox / Debunked Myth'
        : 'Contradicts Verified Archive';
    epistemicTag = 'debunked-myth';
  } else if (bestMatch) {
    verdict = bestMatch.entry.verdict;
    verdictLabel =
      bestMatch.entry.polarity === 'plausible'
        ? 'Plausible Extrapolation'
        : 'Verified by Museum Archive';
    epistemicTag = bestMatch.entry.epistemicTag;
  } else {
    const resolved = verdictFromScore(finalScore);
    verdict = finalScore >= 40 ? 'unverified' : resolved.verdict;
    verdictLabel =
      finalScore >= 40 ? 'Not Found in Local Archive' : resolved.label;
    epistemicTag =
      finalScore < 35 ? 'debunked-myth' : 'imaginative-speculation';
  }

  let explanation: string;
  if (isVerifiedMythRefutation && bestMatch) {
    explanation = `Correct! Your statement aligns with established physics by refuting a known myth (${bestMatch.entry.referenceCode}). ${bestMatch.entry.explanation}`;
  } else if (isContradictingArchive && bestMatch) {
    explanation =
      bestMatch.entry.polarity === 'false'
        ? bestMatch.entry.explanation
        : `Your claim appears to negate verified archive record ${bestMatch.entry.referenceCode} ("${bestMatch.entry.canonicalClaim}"). ${bestMatch.entry.explanation}`;
  } else if (bestMatch) {
    explanation = bestMatch.entry.explanation;
  } else if (finalScore < 40) {
    explanation =
      'Not indexed verbatim in the local archive, yet strong misinformation signals (sensationalist framing or conservation-law contradictions) were detected.';
  } else {
    explanation =
      `This specific claim is not yet indexed in the ${FACT_DATABASE.length}-record Humans Legacy Archive. Tone and precision heuristics are shown below, but external peer-reviewed verification is required—we never guess "Verified" without a source match.`;
  }

  const criticalThinkingTips =
    isContradictingArchive || finalScore < 45
      ? [
          'Verify whether the claim contradicts conservation of energy, relativistic causality, or peer-reviewed consensus.',
          'Watch for emotional framing (ALL CAPS, "miracle", "secret scientists", "100% free") designed to bypass scrutiny.',
          `Check the cited Archive Reference above or browse the full ${FACT_DATABASE.length}-record ledger.`,
        ]
      : !bestMatch
        ? [
            `Because this claim is outside the local ${FACT_DATABASE.length}-record archive, consult primary journals (Nature, Science, IEEE, IPCC, WHO) before treating it as fact.`,
            'Try comparing against the Related Archive Records suggested below or browse the Verified Archive tab.',
          ]
        : [
            'Distinguish between lab-proven physics (Established Science) and 2040s engineering projections (Plausible Extrapolation).',
            'Inspect the Matched Concepts & Polarity check above to see exactly how your phrasing aligned with the archive.',
          ];

  return {
    input,
    score: finalScore,
    rawWeightedScore,
    formulaSummary,
    capAppliedNote,
    verdict,
    verdictLabel,
    epistemicTag,
    archiveStatus,
    breakdown,
    highlightedTriggers,
    inlineSpans: resolveInlineSpans(rawSpans),
    matchedArchiveEntry: bestMatch?.entry,
    archiveMatchDetail: bestMatch ?? undefined,
    relatedArchiveEntries: relatedEntries,
    explanation,
    criticalThinkingTips,
  };
}
