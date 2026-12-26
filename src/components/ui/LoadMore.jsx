import { useEffect, useRef } from 'react';
import { Button } from './Button.jsx';
import { ErrorState } from './states.jsx';

/**
 * Loads the next page when it scrolls near the viewport. The button is the
 * fallback for keyboards and for browsers that do not report the intersection.
 * After a failure it waits for the user, so scrolling cannot hammer the API.
 */
export function LoadMore({ query }) {
  const ref = useRef(null);
  const { hasNextPage, isFetching, isFetchingNextPage, isFetchNextPageError, fetchNextPage } = query;
  const ready = hasNextPage && !isFetching && !isFetchNextPageError;

  useEffect(() => {
    if (!ready || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: '400px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ready, fetchNextPage]);

  if (isFetchNextPageError) {
    return <ErrorState compact error={query.error} onRetry={() => fetchNextPage()} />;
  }
  if (!hasNextPage) return null;
  return (
    <div ref={ref} className="flex justify-center py-6">
      <Button disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
        {isFetchingNextPage ? 'Loading…' : 'Load more'}
      </Button>
    </div>
  );
}
