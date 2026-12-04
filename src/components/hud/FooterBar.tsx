import { ShieldCheck } from 'lucide-react';
import { useMuseumStore } from '../../store/useMuseumStore';

export function FooterBar() {
  const viewMode = useMuseumStore((s) => s.viewMode);
  const openLegalModal = useMuseumStore((s) => s.openLegalModal);
  const openConsentBanner = useMuseumStore((s) => s.openConsentBanner);

  return (
    <footer
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-10 flex items-center justify-between px-4 py-2 text-[11px] text-[var(--text-muted)] ${
        viewMode === '2d'
          ? 'border-t border-[var(--border-subtle)] bg-[var(--surface-glass-strong)] backdrop-blur-md'
          : ''
      }`}
    >
      <div className="pointer-events-auto hidden items-center gap-2 sm:flex">
        <span className="font-mono-tech">Keys:</span>
        <span>1–4 Bays</span>
        <span>·</span>
        <span>W Wing</span>
        <span>·</span>
        <span>X Cross 2026</span>
        <span>·</span>
        <span>Space Sim</span>
        <span>·</span>
        <span>C Cutaway</span>
        <span>·</span>
        <span>V Verify</span>
      </div>

      <div className="pointer-events-auto ml-auto flex items-center gap-3">
        <button
          type="button"
          onClick={() => openConsentBanner()}
          className="flex cursor-pointer items-center gap-1 transition-colors hover:text-[var(--text-primary)]"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span>Privacy & Consent</span>
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => openLegalModal('legal')}
          className="cursor-pointer transition-colors hover:text-[var(--text-primary)]"
        >
          Mentions Légales
        </button>
      </div>
    </footer>
  );
}
