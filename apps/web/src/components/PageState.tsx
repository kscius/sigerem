import type { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';

interface PageStateProps {
  loading: boolean;
  error: string | null;
  empty?: boolean;
  emptyMessage?: string;
  onRetry?: () => void;
  variant?: 'spinner' | 'skeleton';
  skeletonRows?: number;
  children: ReactNode;
}

export function PageState({
  loading,
  error,
  empty = false,
  emptyMessage = 'No hay datos para mostrar.',
  onRetry,
  variant = 'spinner',
  skeletonRows = 5,
  children,
}: PageStateProps) {
  if (loading) {
    if (variant === 'skeleton') {
      return (
        <div className="space-y-2 py-4" role="status" aria-live="polite" aria-label="Cargando datos">
          {Array.from({ length: skeletonRows }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full mb-2" />
          ))}
        </div>
      );
    }

    return (
      <div
        className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        <Spinner className="size-8 text-primary" />
        <p className="text-sm">Cargando datos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16" role="alert">
        <AlertCircle className="w-10 h-10 text-destructive" aria-hidden />
        <p className="text-sm text-destructive text-center max-w-md">{error}</p>
        {onRetry && (
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        )}
      </div>
    );
  }

  if (empty) {
    return <Empty className="py-16">{emptyMessage}</Empty>;
  }

  return <>{children}</>;
}
