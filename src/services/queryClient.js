import { QueryClient } from '@tanstack/react-query';

/** Only failures that a second attempt could fix are retried. */
function shouldRetry(failureCount, error) {
  const transient = error.code === 'NETWORK_ERROR' || error.code === 'UPSTREAM_ERROR';
  return transient && failureCount < 1;
}

export const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      // YouTube quota is scarce, so do not refetch just because a tab regained focus.
      queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, retry: shouldRetry },
    },
  });
