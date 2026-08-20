/**
 * @file submoduleService.js
 * @description API service configuration & calls for Submodule management.
 * Endpoints:
 * - GET /api/sub-module
 * - POST /api/sub-module
 * - GET /api/sub-module/:id
 * - PUT /api/sub-module/:id
 * - DELETE /api/sub-module/:id
 */
import { backendApi } from '@utils/backendApiClient';

export const SUBMODULE_ENDPOINTS = {
  GET_ALL: '/api/sub-module',
  CREATE: '/api/sub-module',
  GET_BY_ID: (id) => `/api/sub-module/${id}`,
  UPDATE: (id) => `/api/sub-module/${id}`,
  DELETE: (id) => `/api/sub-module/${id}`,
};

export const submoduleService = {
  endpoints: SUBMODULE_ENDPOINTS,
  getAll: (options) => backendApi.get(SUBMODULE_ENDPOINTS.GET_ALL, options),
  getById: (id, options) => backendApi.get(SUBMODULE_ENDPOINTS.GET_BY_ID(id), options),
  create: (data, options) => backendApi.post(SUBMODULE_ENDPOINTS.CREATE, data, options),
  update: (id, data, options) => backendApi.put(SUBMODULE_ENDPOINTS.UPDATE(id), data, options),
  delete: (id, options) => backendApi.delete(SUBMODULE_ENDPOINTS.DELETE(id), options),
};

export default submoduleService;
