import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { HOVER_PREVIEW_DELAY_MS } from '../../config/constants.js';
import { cn } from '../../lib/cn.js';
import { formatDuration } from '../../lib/format.js';
import { embedUrl, watchPath } from '../../lib/urls.js';

/** Plays a muted preview after the mouse rests on it. */
export function VideoThumbnail({ video, className }) {
  const [previewing, setPreviewing] = useState(false);
  const timer = useRef(null);

  const stop = () => {
    clearTimeout(timer.current);
    setPreviewing(false);
  };
  const start = (event) => {
    if (event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = setTimeout(() => setPreviewing(true), HOVER_PREVIEW_DELAY_MS);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const duration = video.isLive ? 'Live' : formatDuration(video.duration);
  return (
    // The title is the accessible link to the same page, so this one is skipped by keyboards.
    <Link
      to={watchPath(video.id)}
      tabIndex={-1}
      aria-hidden="true"
      onPointerEnter={start}
      onPointerLeave={stop}
      className={cn('relative block aspect-video overflow-hidden rounded-xl bg-raised', className)}
    >
      {video.thumbnail && (
        <img
          src={video.thumbnail}
          alt=""
          width="480"
          height="270"
          loading="lazy"
          className="size-full object-cover"
        />
      )}
      {duration && (
        <span
          className={cn(
            'absolute right-2 bottom-2 rounded-md px-1.5 py-0.5 text-xs font-semibold text-white',
            video.isLive ? 'bg-red-700' : 'bg-black/85',
          )}
        >
          {duration}
        </span>
      )}
      {previewing && (
        <iframe
          title={`Preview of ${video.title}`}
          tabIndex={-1}
          src={embedUrl(video.id, { autoplay: 1, mute: 1, controls: 0 })}
          allow="autoplay"
          className="pointer-events-none absolute inset-0 size-full"
        />
      )}
    </Link>
  );
}
