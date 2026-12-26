import { apiGet } from '../../../services/apiClient.js';

const channelUrl = (channelId) => `/channels/${encodeURIComponent(channelId)}`;

export const getChannel = ({ channelId, signal }) => apiGet(channelUrl(channelId), { signal });

export const getChannelVideos = ({ channelId, pageToken, signal }) =>
  apiGet(`${channelUrl(channelId)}/videos`, { params: { pageToken }, signal });
