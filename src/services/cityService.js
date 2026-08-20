/**
 * @file cityService.js
 * @description API service configuration & calls for City module.
 * Endpoints:
 * - GET /api/city
 * - PUT /api/city
 */
import { backendApi } from '@utils/backendApiClient';

export const CITY_ENDPOINTS = {
  GET_CITIES: '/api/city',
  UPDATE_CITIES: '/api/city',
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

export const cityService = {
  endpoints: CITY_ENDPOINTS,
  getAll: (params = {}, options) =>
    backendApi.get(`${CITY_ENDPOINTS.GET_CITIES}${buildQueryString(params)}`, options),
  updateStatus: (ids = [], options) =>
    backendApi.put(CITY_ENDPOINTS.UPDATE_CITIES, { ids: Array.isArray(ids) ? ids : [ids] }, options),
};

export default cityService;
