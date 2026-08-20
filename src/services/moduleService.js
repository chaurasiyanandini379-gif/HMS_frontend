/**
 * @file moduleService.js
 * @description API service configuration structure & calls for Module management.
 * Endpoints:
 * - GET /api/module
 * - POST /api/module
 * - GET /api/module/:id
 * - PUT /api/module/:id
 * - DELETE /api/module/:id
 */
import { backendApi } from '@utils/backendApiClient';

export const MODULE_ENDPOINTS = {
  GET_ALL: '/api/module',
  CREATE: '/api/module',
  GET_BY_ID: (id) => `/api/module/${id}`,
  UPDATE: (id) => `/api/module/${id}`,
  DELETE: (id) => `/api/module/${id}`,
};

export const moduleService = {
  endpoints: MODULE_ENDPOINTS,
  getAll: (options) => backendApi.get(MODULE_ENDPOINTS.GET_ALL, options),
  create: (data, options) => backendApi.post(MODULE_ENDPOINTS.CREATE, data, options),
  update: (id, data, options) => backendApi.put(MODULE_ENDPOINTS.UPDATE(id), data, options),
  delete: (id, options) => backendApi.delete(MODULE_ENDPOINTS.DELETE(id), options),
};

export default moduleService;
