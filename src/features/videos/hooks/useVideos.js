import { useQuery } from '@tanstack/react-query';
import { useInfiniteList } from '../../../lib/useInfiniteList.js';
import { queryKeys } from '../../../services/queryKeys.js';
import { getCategories, getTrending } from '../api/videos.api.js';

export const useCategories = () =>
  useQuery({ queryKey: queryKeys.categories(), queryFn: getCategories, staleTime: Infinity });

export const useTrending = (categoryId) =>
  useInfiniteList({
    queryKey: queryKeys.trending(categoryId),
    queryFn: (page) => getTrending({ categoryId, ...page }),
  });
