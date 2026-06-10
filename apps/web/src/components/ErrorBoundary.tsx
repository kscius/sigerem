import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
          <AlertCircle className="h-12 w-12 text-destructive" aria-hidden />
          <h1 className="text-xl font-semibold">Algo salio mal</h1>
          <p className="text-sm text-muted-foreground max-w-md">
            Ocurrio un error inesperado. Puede recargar la pagina para intentar de nuevo.
          </p>
          <Button onClick={() => window.location.reload()}>Recargar pagina</Button>
        </div>
      );
    }

    return this.props.children;
  }
}
