import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  delta?: number | null;
  className?: string;
}

export function TendenciaIndicador({ delta, className }: Props) {
  if (delta == null || !Number.isFinite(delta)) return null;
  const up = delta > 0;
  const flat = delta === 0;
  const Icon = flat ? Minus : up ? TrendingUp : TrendingDown;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium',
        flat && 'text-muted-foreground',
        up && 'text-emerald-600',
        !up && !flat && 'text-red-600',
        className,
      )}
      aria-label={`Tendencia ${delta > 0 ? 'al alza' : delta < 0 ? 'a la baja' : 'sin cambio'} ${Math.abs(delta)}%`}
    >
      <Icon className="h-3 w-3" aria-hidden />
      {delta > 0 ? '+' : ''}{delta}%
    </span>
  );
}
