import { apiGet } from '../../../services/apiClient.js';

export const getCategories = ({ signal } = {}) => apiGet('/categories', { signal });

export const getTrending = ({ categoryId, pageToken, signal }) =>
  apiGet('/videos/trending', { params: { categoryId, pageToken }, signal });
