import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  CheckCircle2,
  Database,
  FileSearch,
  HelpCircle,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { FACT_DATABASE, SAMPLE_CLAIM_CHIPS } from '../../data/factDatabase';
import type {
  ArchiveTopic,
  FactAnalysisResult,
  FactInlineSpan,
  FactVerdict,
} from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';
import { analyzeClaim } from './analyzer';
import { StatusBadge } from '../../components/hud/StatusBadge';
import { ArchieAvatar } from '../mascot/ArchieAvatar';

const VERDICT_STYLE: Record<
  FactVerdict,
  { color: string; stroke: string; badgeClass: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    color: 'text-emerald-300',
    stroke: '#34d399',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
    Icon: CheckCircle2,
  },
  plausible: {
    color: 'text-amber-300',
    stroke: '#fbbf24',
    badgeClass: 'border-amber-400/40 bg-amber-500/15 text-amber-200',
    Icon: Sparkles,
  },
  unverified: {
    color: 'text-slate-300',
    stroke: '#94a3b8',
    badgeClass: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
    Icon: HelpCircle,
  },
  misleading: {
    color: 'text-orange-300',
    stroke: '#fb923c',
    badgeClass: 'border-orange-400/40 bg-orange-500/15 text-orange-200',
    Icon: AlertTriangle,
  },
  intox: {
    color: 'text-rose-300',
    stroke: '#fb7185',
    badgeClass: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    Icon: ShieldAlert,
  },
};

const TOPIC_FILTERS: Array<{ id: ArchiveTopic | 'all'; label: string }> = [
  { id: 'all', label: `All (${FACT_DATABASE.length})` },
  { id: 'ai-neuro', label: 'AI & Neural BCI' },
  { id: 'materials-fab', label: 'Materials & 3D Print' },
  { id: 'quantum', label: 'Quantum' },
  { id: 'nanomedicine', label: 'Nanomedicine' },
  { id: 'fusion', label: 'Fusion' },
  { id: 'space', label: 'Space & Dyson' },
  { id: 'general-science', label: 'General Science' },
];

function ScoreGauge({ score, verdict }: { score: number; verdict: FactVerdict }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - score / 100);
  const { stroke, color } = VERDICT_STYLE[verdict];

  return (
    <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
      <svg viewBox="0 0 104 104" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="8"
        />
        <circle
          cx="52"
          cy="52"
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-mono-tech text-2xl font-bold ${color}`}>
          {score}%
        </span>
        <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
          reliability
        </span>
      </div>
    </div>
  );
}

function AnnotatedClaimText({
  text,
  spans,
}: {
  text: string;
  spans: FactInlineSpan[];
}) {
  if (spans.length === 0) {
    return (
      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
        &ldquo;{text}&rdquo;
      </p>
    );
  }

  const nodes: ReactNode[] = [];
  let cursor = 0;

  spans.forEach((span, idx) => {
    if (span.start > cursor) {
      nodes.push(
        <span key={`plain-${idx}`}>{text.slice(cursor, span.start)}</span>,
      );
    }
    const markClass =
      span.kind === 'evidence'
        ? 'rounded bg-emerald-500/20 px-1 py-0.5 text-emerald-200 underline decoration-emerald-400/70 underline-offset-2'
        : 'rounded bg-rose-500/25 px-1 py-0.5 text-rose-200 underline decoration-rose-400/80 underline-offset-2';
    nodes.push(
      <mark key={`span-${idx}`} title={span.reason} className={markClass}>
        {text.slice(span.start, span.end)}
      </mark>,
    );
    cursor = span.end;
  });

  if (cursor < text.length) {
    nodes.push(<span key="plain-tail">{text.slice(cursor)}</span>);
  }

  return (
    <p className="text-xs leading-relaxed text-[var(--text-primary)]">
      &ldquo;{nodes}&rdquo;
    </p>
  );
}

export function ArchiveTerminalModal() {
  const isOpen = useMuseumStore((s) => s.isFactCheckerOpen);
  const prefill = useMuseumStore((s) => s.factCheckerPrefill);
  const mascotIntrusion = useMuseumStore((s) => s.mascotIntrusion);
  const retroTheme1998 = useMuseumStore((s) => s.retroTheme1998);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const closeFactChecker = useMuseumStore((s) => s.closeFactChecker);
  const setMascotSpeech = useMuseumStore((s) => s.setMascotSpeech);
  const announce = useMuseumStore((s) => s.announce);

  const [activeTab, setActiveTab] = useState<'verify' | 'archive'>('verify');
  const [claimText, setClaimText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [result, setResult] = useState<FactAnalysisResult | null>(null);
  const [archiveTopic, setArchiveTopic] = useState<ArchiveTopic | 'all'>('all');
  const [archiveQuery, setArchiveQuery] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const runAnalysis = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setResult(null);
      const errMsg =
        'Hold on! The claim box is empty — enter a scientific claim (at least 12 characters) or pick a preset below so I can verify it.';
      setInputError(errMsg);
      setMascotSpeech(errMsg, 'alert');
      announce(errMsg);
      textareaRef.current?.focus();
      return;
    }

    setInputError(null);
    const analysis = analyzeClaim(trimmed);
    setResult(analysis);
    setActiveTab('verify');
    announce(
      `Archive verification complete: reliability ${analysis.score} percent, ${analysis.verdictLabel}.`,
    );

    if (trimmed.length < 12) {
      const shortMsg =
        'Too short to verify (< 12 characters)! Enter a full scientific claim (subject + assertion) so I can check it against our 40-record archive.';
      setInputError(shortMsg);
      setMascotSpeech(shortMsg, 'alert');
    } else if (/\b(clippy|bonzi|1998)\b/i.test(trimmed)) {
      setMascotSpeech(
        'Aha! Mentioning 1998 legends in the verification terminal? I knew you had retro taste!',
        'retro98',
      );
    } else if (
      analysis.archiveStatus === 'contradicts-archive' ||
      analysis.verdict === 'intox' ||
      analysis.verdict === 'misleading'
    ) {
      setMascotSpeech(
        `Alert! Archive contradiction / ${analysis.verdictLabel} detected (${analysis.score}%) — inspect the matched record and red flags!`,
        'alert',
      );
    } else if (analysis.archiveStatus === 'verified-match' && analysis.verdict === 'verified') {
      setMascotSpeech(
        `Verified against ${analysis.matchedArchiveEntry?.referenceCode ?? 'archive'} (${analysis.score}%)!`,
        'excited',
      );
    } else if (analysis.archiveStatus === 'not-in-archive') {
      setMascotSpeech(
        `Not indexed in the local ${FACT_DATABASE.length}-record archive (${analysis.score}%). Check related archive records or external sources!`,
        'thinking',
      );
    } else {
      setMascotSpeech(
        `Analyzed (${analysis.score}%): ${analysis.verdictLabel}. Inspect the weighted sub-metrics below.`,
        'thinking',
      );
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveTab('verify');
    setInputError(null);

    if (prefill.trim()) {
      setClaimText(prefill);
      runAnalysis(prefill);
    } else {
      // Always open completely blank when launched from TopBar ("Info ou intox ?") or shortcut V
      setClaimText('');
      setResult(null);
    }

    const timer = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 30);
    return () => {
      window.clearTimeout(timer);
      previousFocusRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, prefill]);

  const filteredArchive = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    return FACT_DATABASE.filter((entry) => {
      if (archiveTopic !== 'all' && entry.topic !== archiveTopic) return false;
      if (!q) return true;
      return (
        entry.canonicalClaim.toLowerCase().includes(q) ||
        entry.source.toLowerCase().includes(q) ||
        entry.referenceCode.toLowerCase().includes(q) ||
        entry.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [archiveTopic, archiveQuery]);

  if (!isOpen) return null;

  const VerdictIcon = result ? VERDICT_STYLE[result.verdict].Icon : FileSearch;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-terminal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeFactChecker();
      }}
    >
      <div className="museum-glass flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--accent-brass)]/40 bg-[var(--accent-brass)]/12">
              <FileSearch
                className="h-4 w-4 text-[var(--accent-brass)]"
                aria-hidden="true"
              />
            </div>
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[var(--accent-brass)]">
                Défi · Info ou intox ? · {FACT_DATABASE.length}-Record Scientific Archive
              </p>
              <h2
                id="archive-terminal-title"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Archive Verification Terminal
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeFactChecker}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close Archive Verification Terminal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Tabs: Verify Claim vs Browse Verified Archive */}
        <div
          role="tablist"
          aria-label="Archive Verification Terminal views"
          className="flex gap-1 border-b border-[var(--border-subtle)] bg-black/25 px-5 py-2"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'verify'}
            onClick={() => setActiveTab('verify')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'verify'
                ? 'bg-white/14 text-white'
                : 'text-[var(--text-secondary)] hover:bg-white/8 hover:text-white'
            }`}
          >
            <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Verify a Claim</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'archive'}
            onClick={() => setActiveTab('archive')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === 'archive'
                ? 'bg-white/14 text-white'
                : 'text-[var(--text-secondary)] hover:bg-white/8 hover:text-white'
            }`}
          >
            <Database className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Browse Archive ({FACT_DATABASE.length} Records)</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {activeTab === 'verify' ? (
            <>
              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runAnalysis(claimText);
                }}
                className="space-y-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="fact-claim-input"
                    className="text-xs font-medium text-[var(--text-primary)]"
                  >
                    Enter any scientific, historical, or viral claim (English or French)
                  </label>
                  <span className="font-mono-tech text-[10px] text-[var(--text-muted)]">
                    Concept + polarity archive check
                  </span>
                </div>

                <textarea
                  ref={textareaRef}
                  id="fact-claim-input"
                  rows={3}
                  value={claimText}
                  onChange={(e) => {
                    setClaimText(e.target.value);
                    if (inputError) setInputError(null);
                  }}
                  placeholder={`Type a claim to verify against the ${FACT_DATABASE.length}-record Museum Archive (e.g., “Self-healing bio-concrete embeds Bacillus bacteria” or “Tokamak fusion reactors cannot have a Chernobyl meltdown”)…`}
                  className="w-full resize-none rounded-xl border border-[var(--border-strong)] bg-black/40 p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-brass)] focus:outline-none"
                />

                {inputError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-xl border border-rose-400/45 bg-rose-500/12 px-3 py-2 text-xs text-rose-200"
                  >
                    {mascotIntrusion !== 'muted' && (
                      <div className="shrink-0">
                        <ArchieAvatar
                          mood="alert"
                          retroTheme1998={retroTheme1998}
                          reducedMotion={reducedMotion}
                          size={32}
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="font-mono-tech block text-[10px] font-semibold uppercase tracking-[0.16em] text-rose-300">
                        {mascotIntrusion !== 'muted'
                          ? 'A.R.C.H.I.E. 98 · Alert'
                          : 'Verification Input Required'}
                      </span>
                      <p className="mt-0.5 leading-relaxed">{inputError}</p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--accent-brass)]/60 bg-[var(--accent-brass)]/20 px-4 py-2 text-xs font-semibold text-[var(--accent-brass)] transition-colors hover:bg-[var(--accent-brass)]/30"
                    >
                      <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verify Against Archive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setClaimText('');
                        setInputError(null);
                        setResult(null);
                        textareaRef.current?.focus();
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white/5 px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    100% local · zero black box
                  </span>
                </div>
              </form>

              {/* 4 One-Click Demo Presets */}
              <div>
                <p className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  Or Try a One-Click Demo Preset (Fact · Extrapolation · Myths)
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {SAMPLE_CLAIM_CHIPS.map((chip) => {
                    const dotColor =
                      chip.category === 'verified'
                        ? 'bg-emerald-400'
                        : chip.category === 'forecast'
                          ? 'bg-amber-400'
                          : 'bg-rose-400';
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => {
                          setClaimText(chip.claim);
                          runAnalysis(chip.claim);
                        }}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white/[0.04] px-3 py-2 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:bg-white/10 hover:text-white"
                      >
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{chip.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Analysis Result */}
              {result && (
                <section
                  aria-label="Verification Result"
                  className="space-y-4 rounded-2xl border border-[var(--border-strong)] bg-black/35 p-4"
                >
                  {/* Top Verdict Summary */}
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <ScoreGauge score={result.score} verdict={result.verdict} />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${VERDICT_STYLE[result.verdict].badgeClass}`}
                        >
                          <VerdictIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{result.verdictLabel}</span>
                        </span>

                        {result.epistemicTag === 'debunked-myth' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/35 bg-rose-500/12 px-2.5 py-0.5 text-[11px] font-medium text-rose-300">
                            Debunked / Contradicted
                          </span>
                        ) : (
                          <StatusBadge status={result.epistemicTag} />
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                        {result.explanation}
                      </p>

                      {/* Explicit Archive Cross-Reference Proof Card */}
                      {result.archiveMatchDetail ? (
                        <div className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] px-3 py-2.5 text-[11px] text-[var(--text-secondary)]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                              <BookOpen
                                className="h-3.5 w-3.5 text-[var(--accent-brass)]"
                                aria-hidden="true"
                              />
                              <span className="font-mono-tech text-[var(--accent-brass)]">
                                {result.archiveMatchDetail.entry.referenceCode}
                              </span>
                              <span>
                                · {result.archiveMatchDetail.entry.source} (
                                {result.archiveMatchDetail.entry.year})
                              </span>
                            </span>
                            <span
                              className={`font-mono-tech rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                result.archiveMatchDetail.polarityRelation === 'agrees'
                                  ? 'bg-emerald-500/18 text-emerald-200'
                                  : 'bg-rose-500/20 text-rose-200'
                              }`}
                            >
                              {result.archiveMatchDetail.polarityRelation === 'agrees'
                                ? 'POLARITY: ALIGNS'
                                : 'POLARITY: CONTRADICTS'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            Verified concepts:{' '}
                            <span className="font-mono-tech text-[var(--text-primary)]">
                              {result.archiveMatchDetail.matchedConcepts.join(' · ')}
                            </span>
                          </p>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-slate-400/25 bg-slate-500/10 px-3 py-2 text-[11px] text-slate-200">
                          <strong>Archive Coverage Notice:</strong> No direct 2-concept match found in the local {FACT_DATABASE.length}-record Museum Archive. Reliability is intentionally capped to avoid false certainty.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Inline Claim Highlighting */}
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-black/40 p-3.5">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                        Inline Claim Inspection (Hover Highlights for Reasoning)
                      </h3>
                      <div className="flex items-center gap-3 text-[10px]">
                        <span className="flex items-center gap-1 text-emerald-300">
                          <span className="h-2 w-2 rounded-sm bg-emerald-400/70" />
                          Evidence Cue
                        </span>
                        <span className="flex items-center gap-1 text-rose-300">
                          <span className="h-2 w-2 rounded-sm bg-rose-400/80" />
                          Red Flag
                        </span>
                      </div>
                    </div>
                    <AnnotatedClaimText
                      text={result.input}
                      spans={result.inlineSpans}
                    />
                  </div>

                  {/* Transparent Mathematical Formula Bar */}
                  <div className="rounded-xl border border-[var(--accent-brass)]/35 bg-[var(--accent-brass)]/8 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-brass)]">
                      <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Weighted Mathematical Formula</span>
                    </div>
                    <p className="font-mono-tech mt-1 text-xs text-white">
                      Score = {result.formulaSummary}
                    </p>
                    {result.capAppliedNote && (
                      <p className="mt-1 text-[11px] text-amber-200">
                        {result.capAppliedNote}
                      </p>
                    )}
                  </div>

                  {/* 4 Weighted Sub-Metric Cards */}
                  <div>
                    <h3 className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      Weighted Sub-Metric Breakdown (Weights Sum to 100%)
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {result.breakdown.map((item) => {
                        const barColor =
                          item.subScore >= 75
                            ? 'bg-emerald-400'
                            : item.subScore >= 50
                              ? 'bg-amber-400'
                              : 'bg-rose-400';

                        return (
                          <div
                            key={item.id}
                            className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.03] p-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-medium text-[var(--text-primary)]">
                                {item.name}
                              </span>
                              <span className="font-mono-tech shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[var(--accent-brass)]">
                                w = {Math.round(item.weight * 100)}%
                              </span>
                            </div>

                            <div className="mt-2 flex items-baseline justify-between gap-2 font-mono-tech text-[11px]">
                              <span className="text-[var(--text-primary)]">
                                Sub-score: <strong>{item.subScore}/100</strong>
                              </span>
                              <span className="text-emerald-300">
                                +{item.weightedContribution.toFixed(1)} pts
                              </span>
                            </div>

                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${item.subScore}%` }}
                              />
                            </div>

                            <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                              {item.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Related Archive Records (especially helpful when a claim is outside the archive) */}
                  {result.relatedArchiveEntries.length > 0 && (
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-3">
                      <h3 className="font-mono-tech mb-2 text-[10px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                        Related Records in Museum Archive
                      </h3>
                      <div className="space-y-1.5">
                        {result.relatedArchiveEntries.map((entry) => (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => {
                              setClaimText(entry.canonicalClaim);
                              runAnalysis(entry.canonicalClaim);
                            }}
                            className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-black/25 px-3 py-2 text-left text-[11px] transition-colors hover:bg-white/10"
                          >
                            <span className="min-w-0 flex-1 truncate text-[var(--text-primary)]">
                              <span className="font-mono-tech mr-1.5 text-[var(--accent-brass)]">
                                {entry.referenceCode}
                              </span>
                              {entry.canonicalClaim}
                            </span>
                            <span className="font-mono-tech shrink-0 text-[10px] text-[var(--text-muted)]">
                              Compare →
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Critical Thinking Checklist */}
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-white/[0.02] p-3">
                    <h3 className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--accent-brass)]">
                      Critical Thinking Checklist
                    </h3>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[11px] text-[var(--text-secondary)]">
                      {result.criticalThinkingTips.map((tip) => (
                        <li key={tip}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}
            </>
          ) : (
            /* ===================== TAB 2: BROWSE VERIFIED ARCHIVE (32 RECORDS) ===================== */
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={archiveQuery}
                    onChange={(e) => setArchiveQuery(e.target.value)}
                    placeholder="Filter archive by keyword, source, or ARC code…"
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-black/40 py-2 pl-9 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-brass)] focus:outline-none"
                  />
                </div>
                <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
                  Showing {filteredArchive.length} / {FACT_DATABASE.length} records
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TOPIC_FILTERS.map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setArchiveTopic(tf.id)}
                    aria-pressed={archiveTopic === tf.id}
                    className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                      archiveTopic === tf.id
                        ? 'border-[var(--accent-brass)] bg-[var(--accent-brass)]/20 text-[var(--accent-brass)]'
                        : 'border-[var(--border-subtle)] bg-white/[0.03] text-[var(--text-secondary)] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                {filteredArchive.map((entry) => {
                  const badgeColor =
                    entry.polarity === 'true'
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                      : entry.polarity === 'plausible'
                        ? 'border-amber-400/35 bg-amber-500/15 text-amber-200'
                        : 'border-rose-400/35 bg-rose-500/15 text-rose-200';
                  const badgeLabel =
                    entry.polarity === 'true'
                      ? 'Verified Fact'
                      : entry.polarity === 'plausible'
                        ? 'Plausible Forecast'
                        : 'Debunked Myth';

                  return (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-black/30 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[11px] font-semibold text-[var(--accent-brass)]">
                            {entry.referenceCode}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${badgeColor}`}
                          >
                            {badgeLabel}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setClaimText(entry.canonicalClaim);
                            runAnalysis(entry.canonicalClaim);
                          }}
                          className="cursor-pointer text-[11px] font-medium text-[var(--accent-brass)] hover:underline"
                        >
                          Test in Verifier →
                        </button>
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-[var(--text-primary)]">
                        {entry.canonicalClaim}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                        {entry.explanation}
                      </p>
                      <p className="font-mono-tech mt-1.5 text-[10px] text-[var(--text-muted)]">
                        Source: {entry.source} ({entry.year})
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
