import { apiGet } from '../../../services/apiClient.js';

export const searchVideos = ({ q, order, duration, uploaded, pageToken, signal }) =>
  apiGet('/search', { params: { q, order, duration, uploaded, pageToken }, signal });

export const getSuggestions = ({ q, signal }) =>
  apiGet('/suggestions', { params: { q }, signal });
