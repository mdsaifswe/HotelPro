import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...', fullScreen = false }) => {
  const wrapperClass = fullScreen
    ? 'flex min-h-[60vh] flex-col items-center justify-center gap-3 p-8'
    : 'flex flex-col items-center justify-center gap-3 py-12';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <Loader2 className="h-9 w-9 animate-spin text-gold-600" />
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
