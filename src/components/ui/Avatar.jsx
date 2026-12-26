import { useState } from 'react';
import { cn } from '../../lib/cn.js';

/** Decorative: always shown next to the name. Falls back to an initial if the image is gone. */
export function Avatar({ src, name, className }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const shape = cn('shrink-0 rounded-full', className ?? 'size-9');

  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt=""
        width="36"
        height="36"
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={cn('bg-raised object-cover', shape)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn('flex items-center justify-center bg-raised font-semibold uppercase', shape)}
    >
      {name?.replace(/^@/, '').charAt(0) || '?'}
    </span>
  );
}
