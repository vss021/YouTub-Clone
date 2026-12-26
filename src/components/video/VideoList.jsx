import { cn } from '../../lib/cn.js';
import { LoadMore } from '../ui/LoadMore.jsx';
import { EmptyState, ErrorState, Skeleton } from '../ui/states.jsx';
import { VideoCard } from './VideoCard.jsx';

const LAYOUTS = {
  grid: 'grid grid-cols-[repeat(auto-fill,minmax(min(17rem,100%),1fr))] gap-x-4 gap-y-8',
  row: 'flex max-w-5xl flex-col gap-6 sm:gap-4',
  compact: 'flex flex-col gap-3',
};

function CardSkeleton({ layout }) {
  return (
    <div className={cn('flex gap-3', layout === 'grid' && 'flex-col', layout === 'row' && 'flex-col sm:flex-row')}>
      <Skeleton
        className={cn(
          'aspect-video rounded-xl',
          layout === 'row' && 'sm:w-64 lg:w-80',
          layout === 'compact' && 'w-40 shrink-0',
        )}
      />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}

export function VideoListSkeleton({ layout = 'grid', count = 12 }) {
  return (
    <div role="status" aria-label="Loading videos" className={LAYOUTS[layout]}>
      {Array.from({ length: count }, (_, index) => (
        <CardSkeleton key={index} layout={layout} />
      ))}
    </div>
  );
}

/** Renders every state of an infinite list of videos (see useInfiniteList). */
export function VideoList({ query, layout = 'grid', empty }) {
  if (query.isPending) return <VideoListSkeleton layout={layout} />;
  if (query.isError && query.items.length === 0) {
    return <ErrorState error={query.error} onRetry={() => query.refetch()} />;
  }
  if (query.items.length === 0 && !query.hasNextPage) return <EmptyState {...empty} />;
  return (
    <>
      <ul className={LAYOUTS[layout]}>
        {query.items.map((video) => (
          <li key={video.id} className="min-w-0">
            <VideoCard video={video} layout={layout} />
          </li>
        ))}
      </ul>
      <LoadMore query={query} />
    </>
  );
}
