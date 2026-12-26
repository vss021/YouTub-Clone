import { Button } from './Button.jsx';
import { cn } from '../../lib/cn.js';

export function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-raised', className)} />;
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action}
    </div>
  );
}

const TITLES = {
  QUOTA_EXCEEDED: 'Daily YouTube limit reached',
  RATE_LIMITED: 'Slow down a little',
  NOT_FOUND: 'Not available',
};

export function ErrorState({ error, onRetry, compact = false }) {
  const canRetry = onRetry && error.code !== 'NOT_FOUND';
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 px-4 text-center',
        compact ? 'py-6' : 'py-16',
      )}
    >
      <p className="text-lg font-semibold">{TITLES[error.code] ?? 'Could not load this'}</p>
      <p className="max-w-md text-sm text-muted">{error.message}</p>
      {canRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  );
}
