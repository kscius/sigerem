import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const VARIANTS: Record<string, string> = {
  VERDE: 'bg-emerald-100 text-emerald-800',
  AMBAR: 'bg-amber-100 text-amber-800',
  ROJO: 'bg-red-100 text-red-800',
  ALTA: 'bg-red-100 text-red-800',
  MEDIA: 'bg-amber-100 text-amber-800',
  BAJA: 'bg-slate-100 text-slate-700',
  FEDERAL: 'bg-blue-100 text-blue-800',
  ESTATAL: 'bg-green-100 text-green-800',
};

export function StatusBadge({ value, className }: { value: string; className?: string }) {
  const label = value.replace(/_/g, ' ');
  return (
    <Badge variant="secondary" className={cn('font-normal', VARIANTS[value], className)}>
      {label}
    </Badge>
  );
}
