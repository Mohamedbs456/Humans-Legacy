import { useEffect, useRef, useState } from 'react';
import {
  Database,
  FileText,
  Scale,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { LegalTab } from '../../types/museum';
import { useMuseumStore } from '../../store/useMuseumStore';
import {
  inspectMuseumStorage,
  type InspectedStorageEntry,
} from '../../utils/storage';

const TABS: Array<{ id: LegalTab; label: string; Icon: typeof ShieldCheck }> = [
  { id: 'privacy', label: 'Privacy & RGPD', Icon: ShieldCheck },
  { id: 'legal', label: 'Mentions Légales', Icon: Scale },
  { id: 'preferences', label: 'Consent & Local Data', Icon: Database },
];

export function LegalModal() {
  const isOpen = useMuseumStore((s) => s.isLegalModalOpen);
  const initialTab = useMuseumStore((s) => s.legalTab);
  const consent = useMuseumStore((s) => s.consent);

  const closeLegalModal = useMuseumStore((s) => s.closeLegalModal);
  const setConsentDecision = useMuseumStore((s) => s.setConsentDecision);
  const clearAllLocalData = useMuseumStore((s) => s.clearAllLocalData);
  const announce = useMuseumStore((s) => s.announce);

  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [storageEntries, setStorageEntries] = useState<InspectedStorageEntry[]>(
    [],
  );
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const refreshStorage = () => {
    setStorageEntries(inspectMuseumStorage());
  };

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveTab(initialTab);
    refreshStorage();
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    return () => {
      window.clearTimeout(timer);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen) refreshStorage();
  }, [isOpen, consent]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLegalModal();
      }}
    >
      <div className="museum-glass flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/12">
              <FileText className="h-4 w-4 text-emerald-300" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-emerald-300">
                Défi · Conforme by Design (RGPD / CNIL)
              </p>
              <h2
                id="legal-modal-title"
                className="text-base font-semibold text-[var(--text-primary)]"
              >
                Privacy Policy, Mentions Légales &amp; Data Transparency
              </h2>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeLegalModal}
            className="cursor-pointer rounded-lg p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close Privacy and Legal modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div
          role="tablist"
          aria-label="Legal and privacy sections"
          className="flex gap-1 border-b border-[var(--border-subtle)] bg-black/25 px-5 py-2"
        >
          {TABS.map(({ id, label, Icon }) => {
            const selected = activeTab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => {
                  setActiveTab(id);
                  if (id === 'preferences') refreshStorage();
                }}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  selected
                    ? 'bg-white/14 text-white'
                    : 'text-[var(--text-secondary)] hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs leading-relaxed text-[var(--text-secondary)]">
          {activeTab === 'privacy' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3.5 text-emerald-100">
                <p className="font-semibold text-emerald-200">
                  Architectural Privacy Guarantee — Zero Third-Party Requests
                </p>
                <p className="mt-1 text-[11px] leading-relaxed">
                  Humans Legacy is a 100% static client-side application. It loads zero external font CDNs, zero external HDRI/3D asset servers, zero analytics scripts, and zero advertising cookies. Your IP address is never shared with third-party trackers.
                </p>
              </div>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  1. Data Minimization &amp; Local-Only Processing
                </h3>
                <p>
                  No personal data (name, email, IP log, behavioral profile) is collected or transmitted. Text submitted to the <strong>Archive Verification Terminal ("Info ou intox ?")</strong> is analyzed strictly in browser memory by a deterministic JavaScript ruleset and is never persisted or sent to any server.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  2. Local Storage Usage &amp; Consent Enforcement
                </h3>
                <ul className="list-disc space-y-1 pl-4">
                  <li>
                    <code className="font-mono-tech text-[var(--text-primary)]">
                      museum2046_consent_v1
                    </code>{' '}
                    (Strictly Necessary): Stores your consent choice and timestamp.
                  </li>
                  <li>
                    <code className="font-mono-tech text-[var(--text-primary)]">
                      museum2046_mascot_ui_v1
                    </code>{' '}
                    (Strictly Necessary): Stores your <strong>A.R.C.H.I.E. 98</strong> mascot visibility (minimized state) and intrusion level (<strong>Active</strong> / <strong>Discreet</strong> / <strong>Muted</strong>) locally so your mute or discreet preference persists across page reloads even if optional preferences are rejected.
                  </li>
                  <li>
                    <code className="font-mono-tech text-[var(--text-primary)]">
                      museum2046_prefs_v1
                    </code>{' '}
                    (Optional — Consent Required): Stores accessibility settings (High-Contrast, Reduced Motion, Low-Power Mode, 2D/3D view). Never written if you select <strong>Reject All</strong>, and immediately purged if you withdraw consent.
                  </li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  3. Your Rights Under GDPR (Articles 15–22)
                </h3>
                <p>
                  Because all optional preference state stays strictly on your own device, you can inspect, modify, or permanently erase 100% of stored local keys in one click under the <strong>Consent &amp; Local Data</strong> tab at any time.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'legal' && (
            <div className="space-y-4">
              <section className="space-y-1">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Éditeur du site / Project Publisher
                </h3>
                <p>
                  <strong>Humans Legacy</strong> — Educational &amp; hackathon web prototype created for <strong>Nuit de l&apos;Info 2026</strong> (Sujet: <em>Musée 2026</em>). Non-commercial open-science showcase.
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Hébergement / Hosting
                </h3>
                <p>
                  Distributed as a static frontend bundle (HTML/CSS/JS) with zero backend database or server-side user session storage. Compatible with static hosting providers (Vercel, Netlify, GitHub Pages, or local offline preview).
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Propriété Intellectuelle &amp; Open-Source Stack
                </h3>
                <p>
                  All 3D exhibit geometry, GLSL shaders, SVG fallback schematics, and educational archive summaries are original procedural creations built with open-source libraries: React, Three.js, React Three Fiber, Drei, Zustand, Tailwind CSS, and Lucide Icons (MIT License).
                </p>
              </section>

              <section className="space-y-1">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  Avertissement Scientifique / Scientific Disclaimer
                </h3>
                <p>
                  Exhibits explicitly differentiate between <em>Established Science</em>, <em>Plausible Extrapolation</em>, and <em>Imaginative Speculation</em> to promote scientific honesty and critical thinking.
                </p>
              </section>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-4">
              {/* Live Consent Controls */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-black/30 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                      Optional Comfort Preferences Storage
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      Current status:{' '}
                      <span className="font-mono-tech text-[var(--accent-brass)]">
                        {consent === null
                          ? 'Not yet chosen'
                          : consent.preferences
                            ? 'Allowed'
                            : 'Rejected (Strict Mode)'}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setConsentDecision(false);
                        refreshStorage();
                        announce('Optional local preference storage disabled and purged.');
                      }}
                      className="cursor-pointer rounded-lg border border-[var(--border-strong)] bg-white/8 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-white/15"
                    >
                      Reject Optional
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConsentDecision(true);
                        refreshStorage();
                        announce('Optional local preference storage allowed.');
                      }}
                      className="cursor-pointer rounded-lg border border-emerald-400/45 bg-emerald-500/18 px-3 py-1.5 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/28"
                    >
                      Allow Optional
                    </button>
                  </div>
                </div>
              </div>

              {/* Live LocalStorage Inspector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    Live Browser localStorage Inspector ({storageEntries.length}{' '}
                    {storageEntries.length === 1 ? 'key' : 'keys'})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      clearAllLocalData();
                      refreshStorage();
                      announce('Cleared all Humans Legacy local browser data.');
                    }}
                    className="flex cursor-pointer items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-medium text-rose-200 transition-colors hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Clear All Local Data</span>
                  </button>
                </div>

                {storageEntries.length === 0 ? (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-black/25 p-3 text-center text-[11px] text-[var(--text-muted)]">
                    Zero keys currently stored in <code className="font-mono-tech">localStorage</code> for Humans Legacy.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {storageEntries.map((entry) => (
                      <div
                        key={entry.key}
                        className="rounded-xl border border-[var(--border-subtle)] bg-black/30 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <code className="font-mono-tech text-xs font-semibold text-[var(--accent-brass)]">
                            {entry.key}
                          </code>
                          <span className="font-mono-tech rounded bg-white/8 px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                            {entry.category}
                          </span>
                        </div>
                        <pre className="font-mono-tech mt-1.5 overflow-x-auto whitespace-pre-wrap break-all text-[10px] text-[var(--text-secondary)]">
                          {entry.value}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
