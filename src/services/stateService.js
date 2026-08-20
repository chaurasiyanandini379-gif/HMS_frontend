/**
 * @file stateService.js
 * @description API service configuration & calls for State module.
 * Endpoints:
 * - GET /api/state
 * - PUT /api/state
 */
import { backendApi } from '@utils/backendApiClient';

export const STATE_ENDPOINTS = {
  GET_STATES: '/api/state',
  UPDATE_STATES: '/api/state',
};

const buildQueryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const str = query.toString();
  return str ? `?${str}` : '';
};

export const stateService = {
  endpoints: STATE_ENDPOINTS,
  getAll: (params = {}, options) =>
    backendApi.get(`${STATE_ENDPOINTS.GET_STATES}${buildQueryString(params)}`, options),
  updateStatus: (ids = [], options) =>
    backendApi.put(STATE_ENDPOINTS.UPDATE_STATES, { ids: Array.isArray(ids) ? ids : [ids] }, options),
};

export default stateService;
