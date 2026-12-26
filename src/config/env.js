const baseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

export const env = { apiBaseUrl: baseUrl.replace(/\/+$/, '') };
