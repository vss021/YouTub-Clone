import { useQuery } from '@tanstack/react-query';
import { useInfiniteList } from '../../../lib/useInfiniteList.js';
import { queryKeys } from '../../../services/queryKeys.js';
import { getComments, getRelated, getVideo, getVideoChannel } from '../api/watch.api.js';

export const useVideo = (videoId) =>
  useQuery({
    queryKey: queryKeys.video(videoId),
    queryFn: ({ signal }) => getVideo({ videoId, signal }),
  });

export const useVideoChannel = (channelId) =>
  useQuery({
    queryKey: queryKeys.channel(channelId),
    queryFn: ({ signal }) => getVideoChannel({ channelId, signal }),
    enabled: Boolean(channelId),
  });

export const useComments = (videoId) =>
  useInfiniteList({
    queryKey: queryKeys.comments(videoId),
    queryFn: (page) => getComments({ videoId, ...page }),
  });

/** YouTube removed its related videos API, so this shows what is trending. */
export function useRelated(videoId) {
  const query = useInfiniteList({ queryKey: queryKeys.trending(), queryFn: getRelated });
  return { ...query, items: query.items.filter((video) => video.id !== videoId) };
}
