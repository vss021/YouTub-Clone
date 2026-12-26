import { cn } from '../../lib/cn.js';

const VARIANTS = {
  primary: 'bg-foreground text-background hover:opacity-85',
  secondary: 'bg-raised text-foreground hover:bg-raised-hover',
  ghost: 'text-foreground hover:bg-raised',
  danger: 'bg-raised text-danger hover:bg-raised-hover',
};

export function Button({ variant = 'secondary', className, type = 'button', ...props }) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors duration-150 disabled:opacity-60 sm:min-h-9',
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}

export function IconButton({ label, className, type = 'button', ...props }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors duration-150 hover:bg-raised sm:size-10',
        className,
      )}
      {...props}
    />
  );
}
