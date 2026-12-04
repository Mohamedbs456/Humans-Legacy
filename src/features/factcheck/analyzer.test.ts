import { describe, expect, it } from 'vitest';
import { analyzeClaim, METRIC_WEIGHTS } from './analyzer';
import { FACT_DATABASE, SAMPLE_CLAIM_CHIPS } from '../../data/factDatabase';

describe('Archive Verification Terminal — Concept-Group & Polarity Verifier', () => {
  it('contains 40 curated 40-year museum archive records and 6 judge demo presets', () => {
    expect(FACT_DATABASE.length).toBe(40);
    expect(SAMPLE_CLAIM_CHIPS.length).toBe(6);
  });

  it('verifies new 2006–2026 West Wing exhibits (Bio-Concrete fact & Neural Chip myth)', () => {
    const bioFact = analyzeClaim(
      'Self-healing bio-concrete developed at TU Delft embeds dormant Bacillus bacteria and calcium lactate that precipitate sealing limestone when cracks admit rainwater.',
    );
    expect(bioFact.archiveStatus).toBe('verified-match');
    expect(bioFact.matchedArchiveEntry?.referenceCode).toBe('ARC-MAT-01');
    expect(bioFact.verdict).toBe('verified');
    expect(bioFact.score).toBeGreaterThanOrEqual(82);

    const bciMyth = analyzeClaim(
      'SHOCKING!! Commercial neural chips secretly read all human thoughts from space satellites and remotely hijack minds with 100% mind-control!!!',
    );
    expect(bciMyth.archiveStatus).toBe('contradicts-archive');
    expect(bciMyth.matchedArchiveEntry?.referenceCode).toBe('ARC-BCI-02');
    expect(bciMyth.verdict).toBe('intox');
    expect(bciMyth.score).toBeLessThanOrEqual(22);
  });

  it('uses explicit normalized weights summing strictly to 1.0', () => {
    const sum =
      METRIC_WEIGHTS.consensus +
      METRIC_WEIGHTS.evidence +
      METRIC_WEIGHTS.sensationalism +
      METRIC_WEIGHTS.consistency;
    expect(sum).toBeCloseTo(1.0, 6);
  });

  it('is strictly deterministic across repeated invocations', () => {
    const sample =
      'Autonomous biodegradable medical nanobots using optical biosensors are projected to deliver targeted cellular repair inside blood vessels by 2042.';
    expect(analyzeClaim(sample)).toEqual(analyzeClaim(sample));
  });

  it('verifies paraphrased English and French claims against the archive', () => {
    const en = analyzeClaim(
      'Superconducting quantum processors operate near 15 millikelvin inside dilution refrigerators, colder than interstellar space.',
    );
    expect(en.archiveStatus).toBe('verified-match');
    expect(en.matchedArchiveEntry?.referenceCode).toBe('ARC-QC-01');
    expect(en.score).toBeGreaterThanOrEqual(80);
    expect(en.verdict).toBe('verified');

    const fr = analyzeClaim(
      'Les ordinateurs quantiques supraconducteurs refroidissent à 15 millikelvin dans un cryostat à dilution.',
    );
    expect(fr.archiveStatus).toBe('verified-match');
    expect(fr.matchedArchiveEntry?.referenceCode).toBe('ARC-QC-01');
    expect(fr.score).toBeGreaterThanOrEqual(78);
  });

  it('handles polarity & negation accurately (refuting myths vs negating verified facts)', () => {
    // Repeating a debunked myth -> Intox
    const repeatsMyth = analyzeClaim(
      'A tokamak fusion reactor can suffer a runaway Chernobyl meltdown when power fails.',
    );
    expect(repeatsMyth.archiveStatus).toBe('contradicts-archive');
    expect(repeatsMyth.verdict).toBe('intox');
    expect(repeatsMyth.score).toBeLessThanOrEqual(26);

    // Accurately refuting that same myth -> Verified Science!
    const refutesMyth = analyzeClaim(
      'A tokamak fusion reactor cannot suffer a runaway Chernobyl meltdown when power fails.',
    );
    expect(refutesMyth.archiveStatus).toBe('verified-match');
    expect(refutesMyth.verdict).toBe('verified');
    expect(refutesMyth.archiveMatchDetail?.polarityRelation).toBe('agrees');
    expect(refutesMyth.score).toBeGreaterThanOrEqual(80);

    // Negating a verified fact -> Contradicts Verified Archive!
    const negatesFact = analyzeClaim(
      'CRISPR-Cas9 gene-editing therapy was not approved for treating sickle cell disease.',
    );
    expect(negatesFact.archiveStatus).toBe('contradicts-archive');
    expect(negatesFact.archiveMatchDetail?.polarityRelation).toBe('contradicts');
    expect(negatesFact.score).toBeLessThanOrEqual(25);
  });

  it('refuses to guess Verified Science for unarchived claims and surfaces related archive records', () => {
    // Single-concept overlap ("quantum") must NOT falsely trigger an archive verification
    const looseQuantum = analyzeClaim(
      'Quantum computers are really fascinating machines built in research labs.',
    );
    expect(looseQuantum.archiveStatus).toBe('not-in-archive');
    expect(looseQuantum.verdict).toBe('unverified');
    expect(looseQuantum.score).toBeLessThanOrEqual(64);
    expect(looseQuantum.relatedArchiveEntries.length).toBeGreaterThan(0);

    // Completely outside archive topic
    const unindexed = analyzeClaim(
      'Purple clouds on Jupiter contain crystalline banana formations according to blogs.',
    );
    expect(unindexed.archiveStatus).toBe('not-in-archive');
    expect(unindexed.verdict).toBe('unverified');
    expect(unindexed.score).toBeLessThanOrEqual(64);
  });

  it('computes exact weighted contributions and valid inline highlight offsets', () => {
    const claim =
      'SHOCKING!! Secret scientists hide a perpetual motion magnet motor that generates 100% free infinite electricity with zero input!!!';
    const res = analyzeClaim(claim);
    expect(res.score).toBeLessThanOrEqual(25);
    expect(res.verdict).toBe('intox');
    expect(res.inlineSpans.some((s) => s.kind === 'red-flag')).toBe(true);

    const recomputed = res.breakdown.reduce(
      (acc, m) => acc + m.weightedContribution,
      0,
    );
    expect(recomputed).toBeCloseTo(res.rawWeightedScore, 1);

    for (const span of res.inlineSpans) {
      expect(claim.slice(span.start, span.end)).toBe(span.text);
    }
  });

  it('penalizes custom French sensationalism and handles empty/short inputs safely', () => {
    const empty = analyzeClaim('   ');
    expect(empty.score).toBe(50);
    expect(empty.archiveStatus).toBe('not-in-archive');

    const sensationalFr = analyzeClaim(
      'INCROYABLE!! Complot caché par les labos : énergie libre 100% garanti sans aucune source!!!',
    );
    expect(sensationalFr.score).toBeLessThanOrEqual(35);
  });
});
