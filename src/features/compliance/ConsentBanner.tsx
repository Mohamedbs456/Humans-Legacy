import { useState } from 'react';
import { Check, Lock, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { useMuseumStore } from '../../store/useMuseumStore';

export function ConsentBanner() {
  const isOpen = useMuseumStore((s) => s.isConsentBannerOpen);
  const hasEnteredMuseum = useMuseumStore((s) => s.hasEnteredMuseum);
  const viewMode = useMuseumStore((s) => s.viewMode);
  const existingConsent = useMuseumStore((s) => s.consent);
  const setConsentDecision = useMuseumStore((s) => s.setConsentDecision);
  const openLegalModal = useMuseumStore((s) => s.openLegalModal);
  const announce = useMuseumStore((s) => s.announce);

  const [showCustomize, setShowCustomize] = useState(false);
  const [preferencesAllowed, setPreferencesAllowed] = useState(
    existingConsent?.preferences ?? false,
  );

  if (!isOpen || !hasEnteredMuseum) return null;

  const handleDecision = (allowPrefs: boolean, label: string) => {
    setConsentDecision(allowPrefs);
    setShowCustomize(false);
    announce(label);
  };

  return (
    <section
      role="region"
      aria-label="Privacy and local storage preferences"
      className={`pointer-events-none fixed inset-x-3 z-40 sm:left-4 sm:right-auto sm:w-full sm:max-w-[392px] ${
        viewMode === '3d' ? 'bottom-24' : 'bottom-12'
      }`}
    >
      <div className="museum-glass pointer-events-auto rounded-2xl border-[var(--border-strong)] p-3.5 shadow-2xl">
        <div className="space-y-2.5">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
                  Conforme by Design · Zero Trackers
                </span>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-primary)]">
              <strong>Humans Legacy</strong> uses <strong>zero third-party trackers, zero ads, and zero external analytics</strong>. Optional local browser storage saves display preferences only with your consent.
            </p>
            <button
              type="button"
              onClick={() => openLegalModal('privacy')}
              className="cursor-pointer text-[11px] text-[var(--accent-brass)] underline-offset-2 hover:underline"
            >
              Read Privacy Policy &amp; Mentions Légales
            </button>
          </div>

          {/* Equal-weight CNIL-compliant action buttons (identical width & visual weight) */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleDecision(
                  false,
                  'Rejected optional storage. Only minimal consent record retained.',
                )
              }
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[var(--border-strong)] bg-white/8 px-2 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/16"
            >
              <X className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Reject All</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              aria-expanded={showCustomize}
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[var(--border-strong)] bg-white/8 px-2 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/16"
            >
              <SlidersHorizontal className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Customize</span>
            </button>

            <button
              type="button"
              onClick={() =>
                handleDecision(
                  true,
                  'Accepted local comfort preferences storage.',
                )
              }
              className="flex cursor-pointer items-center justify-center gap-1 rounded-xl border border-[var(--border-strong)] bg-white/8 px-2 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/16"
            >
              <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Accept All</span>
            </button>
          </div>
        </div>

        {/* Expandable Granular Preferences Panel */}
        {showCustomize && (
          <div className="mt-3 max-h-[min(240px,max(120px,calc(100vh-576px)))] space-y-2 overflow-y-auto border-t border-[var(--border-subtle)] pt-3 pr-0.5">
            <div className="grid grid-cols-1 gap-2">
              {/* Strictly Necessary */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-black/30 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white">
                    Strictly Necessary
                  </span>
                  <span className="font-mono-tech inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                    <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                    Always On
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Records your consent decision (`museum2046_consent_v1`) and A.R.C.H.I.E. 98 visibility/intrusion choice (`museum2046_mascot_ui_v1`) locally so mute or discreet settings persist across reloads.
                </p>
              </div>

              {/* Optional Preferences */}
              <label className="flex cursor-pointer flex-col justify-between rounded-xl border border-[var(--border-strong)] bg-black/30 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white">
                    Comfort Preferences
                  </span>
                  <input
                    type="checkbox"
                    checked={preferencesAllowed}
                    onChange={(e) => setPreferencesAllowed(e.target.checked)}
                    className="h-4 w-4 cursor-pointer accent-[#c8b590]"
                  />
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Optionally saves High-Contrast, Reduced Motion, 2D/3D view, and Mascot minimized state locally.
                </p>
              </label>

              {/* Zero Trackers Architecture */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-black/30 p-2.5 opacity-85">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-white">
                    Analytics &amp; Trackers
                  </span>
                  <span className="font-mono-tech rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                    0 Active
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                  Disabled by architecture. No cookies, telemetry pixels, or third-party CDN fonts exist in this app.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  handleDecision(
                    preferencesAllowed,
                    `Saved custom privacy preferences (comfort storage ${
                      preferencesAllowed ? 'enabled' : 'disabled'
                    }).`,
                  )
                }
                className="cursor-pointer rounded-xl border border-[var(--accent-brass)]/60 bg-[var(--accent-brass)]/20 px-4 py-1.5 text-xs font-semibold text-[var(--accent-brass)] transition-colors hover:bg-[var(--accent-brass)]/30"
              >
                Save Preferences
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
