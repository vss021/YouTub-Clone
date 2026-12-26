import { env } from '../config/env.js';

export class ApiClientError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR' } = {}) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

/** GETs an endpoint and returns the `data` of its envelope. Empty params are left out. */
export async function apiGet(path, { params = {}, signal } = {}) {
  const search = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ).toString();

  let response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}${search && `?${search}`}`, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiClientError('Could not reach the server. Check your connection and try again.');
  }

  // A static host without the API answers with index.html, so the body may not be JSON.
  const body = await response.json().catch(() => null);
  if (response.ok && body && 'data' in body) return body.data;
  throw new ApiClientError(
    body?.error?.message ?? 'The server sent an unexpected response. Try again later.',
    { status: response.status, code: body?.error?.code ?? 'UNEXPECTED_RESPONSE' },
  );
}
