import { useState } from 'react';
import { cn } from '../../../lib/cn.js';
import { formatCountLabel, formatTimeAgo } from '../../../lib/format.js';

const URL_PATTERN = /(https?:\/\/[^\s<>"]+)/g;

/** Splits text into strings and links. Everything is rendered as text, never as HTML. */
function linkify(text) {
  return text.split(URL_PATTERN).map((part, index) => {
    if (index % 2 === 0) return part;
    const url = part.replace(/[.,;:!?)\]]+$/, '');
    return (
      // The parts of a fixed string never move, so the index is a stable key.
      <span key={index}>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="underline underline-offset-2"
        >
          {url}
        </a>
        {part.slice(url.length)}
      </span>
    );
  });
}

export function Description({ video }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = video.description.length > 200 || video.description.split('\n').length > 3;
  const facts = [formatCountLabel(video.viewCount, 'view'), formatTimeAgo(video.publishedAt)];

  return (
    <section aria-label="Description" className="rounded-xl bg-raised p-4 text-sm">
      <p className="flex flex-wrap gap-x-3 font-semibold">
        <span>{facts.filter(Boolean).join(' • ')}</span>
        {video.tags.slice(0, 2).map((tag) => (
          <span key={tag} className="font-normal text-muted">
            #{tag}
          </span>
        ))}
      </p>
      {video.description && (
        <p
          className={cn(
            'mt-2 break-words whitespace-pre-line',
            isLong && !expanded && 'line-clamp-3',
          )}
        >
          {linkify(video.description)}
        </p>
      )}
      {isLong && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="mt-2 min-h-8 font-semibold"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}
    </section>
  );
}
