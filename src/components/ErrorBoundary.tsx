import { ReactNode, useEffect, useState } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

export const ErrorBoundary = ({ children }: ErrorBoundaryProps) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const onWindowError = (event: ErrorEvent) => {
      console.error('Unhandled UI error', event.error || event.message);
      setHasError(true);
    };

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('Unhandled promise rejection', event.reason);
      setHasError(true);
    };

    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);

    return () => {
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  if (hasError) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)] flex items-center justify-center p-8">
        <div className="max-w-xl w-full card-zen p-10 text-center space-y-4">
          <h2 className="text-3xl font-black tracking-tighter">Something went wrong</h2>
          <p className="text-[var(--text-muted)]">Please refresh the page. If this continues, contact support.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
