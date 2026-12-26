import { apiGet } from '../../../services/apiClient.js';

const videoUrl = (videoId) => `/videos/${encodeURIComponent(videoId)}`;

export const getVideo = ({ videoId, signal }) => apiGet(videoUrl(videoId), { signal });

export const getComments = ({ videoId, pageToken, signal }) =>
  apiGet(`${videoUrl(videoId)}/comments`, { params: { pageToken }, signal });

export const getRelated = ({ pageToken, signal }) =>
  apiGet('/videos/trending', { params: { pageToken }, signal });

export const getVideoChannel = ({ channelId, signal }) =>
  apiGet(`/channels/${encodeURIComponent(channelId)}`, { signal });
