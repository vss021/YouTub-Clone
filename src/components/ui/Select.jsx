import { useId } from 'react';

/** options: [[value, label]] */
export function Select({ label, options, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-semibold text-muted">
        {label}
      </label>
      <select
        id={id}
        className="min-h-11 rounded-lg border border-control-border bg-surface px-3 text-sm sm:min-h-9"
        {...props}
      >
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}
