import { useQuery } from '@tanstack/react-query';
import { useInfiniteList } from '../../../lib/useInfiniteList.js';
import { queryKeys } from '../../../services/queryKeys.js';
import { getChannel, getChannelVideos } from '../api/channel.api.js';

export const useChannel = (channelId) =>
  useQuery({
    queryKey: queryKeys.channel(channelId),
    queryFn: ({ signal }) => getChannel({ channelId, signal }),
    enabled: Boolean(channelId),
  });

export const useChannelVideos = (channelId) =>
  useInfiniteList({
    queryKey: queryKeys.channelVideos(channelId),
    queryFn: (page) => getChannelVideos({ channelId, ...page }),
  });
