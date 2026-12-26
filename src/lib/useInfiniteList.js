import { useInfiniteQuery } from '@tanstack/react-query';

/**
 * Infinite query over endpoints that return `{ items, nextPageToken }`.
 * `items` is flattened and de-duplicated: YouTube can repeat a result on a later page.
 */
export function useInfiniteList({ queryKey, queryFn, enabled }) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => queryFn({ pageToken: pageParam, signal }),
    initialPageParam: undefined,
    getNextPageParam: (lastPage) => lastPage.nextPageToken ?? undefined,
    enabled,
  });
  const byId = new Map();
  for (const page of query.data?.pages ?? []) {
    for (const item of page.items) if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return { ...query, items: [...byId.values()] };
}
