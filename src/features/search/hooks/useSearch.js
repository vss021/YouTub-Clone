import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { SUGGESTION_DEBOUNCE_MS } from '../../../config/constants.js';
import { useDebouncedValue } from '../../../lib/useDebouncedValue.js';
import { useInfiniteList } from '../../../lib/useInfiniteList.js';
import { queryKeys } from '../../../services/queryKeys.js';
import { getSuggestions, searchVideos } from '../api/search.api.js';

export const useSearchResults = (filters) =>
  useInfiniteList({
    queryKey: queryKeys.search(filters),
    queryFn: (page) => searchVideos({ ...filters, ...page }),
    enabled: filters.q.length > 0,
  });

/** Results are keyed by the text they belong to, so a slow response cannot replace a newer one. */
export function useSuggestions(input) {
  const q = useDebouncedValue(input.trim(), SUGGESTION_DEBOUNCE_MS).slice(0, 100);
  const { data } = useQuery({
    queryKey: queryKeys.suggestions(q),
    queryFn: ({ signal }) => getSuggestions({ q, signal }),
    enabled: q.length > 0,
    staleTime: Infinity,
    retry: false,
    placeholderData: keepPreviousData,
  });
  return input.trim() && q ? (data ?? []) : [];
}
