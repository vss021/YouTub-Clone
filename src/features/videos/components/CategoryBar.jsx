import { cn } from '../../../lib/cn.js';
import { Skeleton } from '../../../components/ui/states.jsx';
import { useCategories } from '../hooks/useVideos.js';

export function CategoryBar({ selectedId, onSelect }) {
  const { data: categories = [], isPending, isError } = useCategories();

  if (isPending) return <Skeleton className="mb-6 h-9 w-full max-w-3xl" />;
  // Filters are optional. If they fail, the feed below reports the problem.
  if (isError) return null;

  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="-mx-1 mb-6 flex gap-3 overflow-x-auto px-1 py-1 [scrollbar-width:thin]"
    >
      {[{ id: undefined, title: 'All' }, ...categories].map(({ id, title }) => {
        const selected = id === selectedId;
        return (
          <button
            key={title}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(id)}
            className={cn(
              'min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold transition-colors duration-150 sm:min-h-9',
              selected
                ? 'bg-foreground text-background'
                : 'bg-raised text-foreground hover:bg-raised-hover',
            )}
          >
            {title}
          </button>
        );
      })}
    </div>
  );
}
