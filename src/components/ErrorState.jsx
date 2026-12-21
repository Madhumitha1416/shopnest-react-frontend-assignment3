import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({ title = 'We couldn’t load this', message, onRetry }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={32} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  );
}
