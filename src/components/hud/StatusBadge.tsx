import { CheckCircle2, Compass, Sparkles } from 'lucide-react';
import type { ScientificStatus } from '../../types/museum';

interface StatusBadgeProps {
  status: ScientificStatus;
  compact?: boolean;
}

const STATUS_META: Record<
  ScientificStatus,
  {
    label: string;
    shortLabel: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  'established-science': {
    label: 'Established Science',
    shortLabel: 'Established',
    className:
      'border-emerald-400/35 bg-emerald-500/12 text-emerald-300',
    Icon: CheckCircle2,
  },
  'plausible-extrapolation': {
    label: 'Plausible Extrapolation',
    shortLabel: 'Plausible',
    className:
      'border-amber-400/35 bg-amber-500/12 text-amber-300',
    Icon: Compass,
  },
  'imaginative-speculation': {
    label: 'Imaginative Speculation',
    shortLabel: 'Speculative',
    className:
      'border-sky-400/35 bg-sky-500/12 text-sky-300',
    Icon: Sparkles,
  },
};

export function StatusBadge({ status, compact = false }: StatusBadgeProps) {
  const { label, shortLabel, className, Icon } = STATUS_META[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{compact ? shortLabel : label}</span>
    </span>
  );
}
