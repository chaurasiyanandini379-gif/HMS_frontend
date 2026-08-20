/**
 * @file Admin/City/Index.jsx
 * @description City Location Master interface for SyncStays platform.
 * Connected strictly to backend endpoints:
 * - GET /api/city
 * - PUT /api/city
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Button from '@components/Button/Button';
import Badge from '@components/Badge/Badge';
import Toast from '@components/Toast/Toast';
import cityService from '@services/cityService';
import stateService from '@services/stateService';
import styles from './Index.module.css';

export default function AdminCityPage() {
  // Real Backend Cities & States State
  const [cities, setCities] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState(null);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Toast Notification State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  /**
   * Fetch states list to populate state filter dropdown
   */
  const fetchStatesList = useCallback(async () => {
    try {
      const response = await stateService.getAll({ getAllState: 'true' });
      let list = [];
      if (Array.isArray(response?.data)) list = response.data;
      else if (response?.data && Array.isArray(response.data.states)) list = response.data.states;
      else if (response?.data && Array.isArray(response.data.data)) list = response.data.data;
      else if (Array.isArray(response)) list = response;

      const normalized = list.map((item, index) => ({
        id: item.id || item._id || `st-${index}`,
        name: item.name || item.stateName || 'State',
        code: item.code || item.stateCode || '',
        countryId: item.countryId || item.country?.id || '',
      }));
      setStates(normalized);
    } catch (err) {
      console.warn('Unable to load states filter list:', err);
    }
  }, []);

  /**
   * Fetch cities from backend GET /api/city
   */
  const fetchCities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        getAllCity: 'true',
        countryData: 'true',
        ...(countryFilter !== 'ALL' ? { countryId: countryFilter } : {}),
        ...(stateFilter !== 'ALL' ? { stateId: stateFilter } : {}),
      };

      const response = await cityService.getAll(params);

      // Extract data array robustly based on backend response shape
      let citiesData = [];
      if (Array.isArray(response?.data)) {
        citiesData = response.data;
      } else if (response?.data && Array.isArray(response.data.cities)) {
        citiesData = response.data.cities;
      } else if (response?.data && Array.isArray(response.data.data)) {
        citiesData = response.data.data;
      } else if (Array.isArray(response)) {
        citiesData = response;
      }

      // Map backend fields to UI row structure
      const normalizedCities = citiesData.map((item, index) => {
        const id = item.id || item._id || `ct-${index}`;
        const name = item.name || item.cityName || 'Untitled City';
        const code =
          item.code ||
          item.cityCode ||
          (name ? name.substring(0, 3).toUpperCase() : 'CT');

        const stateId =
          item.stateId ||
          item.state?.id ||
          (typeof item.state === 'string' ? item.state : '');
        const stateName =
          item.state?.name || item.stateName || item.state?.code || '';

        const countryId =
          item.countryId ||
          item.country?.id ||
          (typeof item.country === 'string' ? item.country : '');
        const countryName =
          item.country?.name || item.countryName || item.country?.code || '';

        const status =
          item.status === 'INACTIVE' || item.isActive === false
            ? 'INACTIVE'
            : 'ACTIVE';

        return {
          id,
          code,
          name,
          stateId,
          stateName,
          countryId,
          countryName,
          status,
          rawItem: item,
        };
      });

      setCities(normalizedCities);
    } catch (err) {
      console.error('API Error fetching cities:', err);
      setError(
        err.message || 'Failed to communicate with backend server (http://localhost:5000).'
      );
    } finally {
      setLoading(false);
    }
  }, [countryFilter, stateFilter]);

  useEffect(() => {
    fetchStatesList();
  }, [fetchStatesList]);

  useEffect(() => {
    fetchCities();
  }, [fetchCities]);

  // Derived list of unique countries for filter dropdown
  const uniqueCountries = useMemo(() => {
    const map = {};
    cities.forEach((c) => {
      if (c.countryId) {
        map[c.countryId] = c.countryName || c.countryId;
      }
    });
    return Object.entries(map).map(([id, name]) => ({ id, name }));
  }, [cities]);

  // Filtered & Searched Data
  const filteredCities = useMemo(() => {
    return cities.filter((ct) => {
      const matchesSearch =
        ct.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ct.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCountry =
        countryFilter === 'ALL' || ct.countryId === countryFilter;
      const matchesState =
        stateFilter === 'ALL' || ct.stateId === stateFilter;
      const matchesStatus =
        statusFilter === 'ALL' || ct.status === statusFilter;
      return matchesSearch && matchesCountry && matchesState && matchesStatus;
    });
  }, [cities, searchQuery, countryFilter, stateFilter, statusFilter]);

  // Paginated Data
  const totalPages = Math.ceil(filteredCities.length / pageSize) || 1;
  const paginatedCities = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredCities.slice(start, start + pageSize);
  }, [filteredCities, currentPage, pageSize]);

  /**
   * Handle Status Toggle Action (Connected to PUT /api/city with body { ids: [id] })
   */
  const handleToggleStatus = async (cityItem) => {
    setUpdatingId(cityItem.id);
    try {
      const response = await cityService.updateStatus([cityItem.id]);

      showToast(
        response?.message || `City status updated for "${cityItem.name}".`,
        'success'
      );

      // Refresh City data directly from GET /api/city
      await fetchCities();
    } catch (err) {
      console.error('API Error updating city status:', err);
      showToast(
        err.message || 'Failed to update city status on the server.',
        'error'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className={styles.page} data-testid="admin-city-page">
      {/* Toast Notification Banner */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Page Header */}
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>City Location Master</h1>
          <p className={styles.subtitle}>
            Manage city reference data, regional mappings, and activation status.
          </p>
        </div>
      </header>

      {/* Controls Bar: Search, Country, State & Status Filters */}
      <div className={styles.controlsBar}>
        <div className={styles.searchGroup}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by city name or code..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div className={styles.filterGroup}>
          {uniqueCountries.length > 0 && (
            <>
              <label className={styles.filterLabel} htmlFor="city-country-filter">
                Country:
              </label>
              <select
                id="city-country-filter"
                className={styles.filterSelect}
                value={countryFilter}
                onChange={(e) => {
                  setCountryFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="ALL">All Countries</option>
                {uniqueCountries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </>
          )}

          <label className={styles.filterLabel} htmlFor="city-state-filter">
            State:
          </label>
          <select
            id="city-state-filter"
            className={styles.filterSelect}
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All States</option>
            {states.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code || 'ST'})
              </option>
            ))}
          </select>

          <label className={styles.filterLabel} htmlFor="city-status-filter">
            Status:
          </label>
          <select
            id="city-status-filter"
            className={styles.filterSelect}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </div>

      {/* City Table Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>City Code</th>
                <th className={styles.th}>City Name</th>
                <th className={styles.th}>State</th>
                <th className={styles.th}>Country</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className={styles.emptyState}>
                    Fetching city reference data from backend (http://localhost:5000/api/city)...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className={styles.emptyState}>
                    <div style={{ color: 'var(--color-error)', marginBottom: 'var(--space-sm)' }}>
                      ⚠️ {error}
                    </div>
                    <Button variant="secondary" size="sm" onClick={fetchCities}>
                      Retry Connection
                    </Button>
                  </td>
                </tr>
              ) : paginatedCities.length > 0 ? (
                paginatedCities.map((ct) => (
                  <tr key={ct.id} className={styles.tr}>
                    <td className={styles.td}>
                      <span className={styles.codeBadge}>{ct.code}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.cityName}>{ct.name}</span>
                    </td>
                    <td className={styles.td}>
                      {ct.stateName ? (
                        <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>
                          {ct.stateName}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)' }}>
                          {ct.stateId || 'Unassigned'}
                        </span>
                      )}
                    </td>
                    <td className={styles.td}>
                      {ct.countryName ? (
                        <span style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                          {ct.countryName}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)' }}>
                          {ct.countryId || 'Global'}
                        </span>
                      )}
                    </td>
                    <td className={styles.td}>
                      <Badge
                        variant={
                          ct.status === 'ACTIVE' ? 'in-house' : 'checked-out'
                        }
                      >
                        {ct.status}
                      </Badge>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.actionsCell}>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={updatingId === ct.id}
                          onClick={() => handleToggleStatus(ct)}
                        >
                          {updatingId === ct.id
                            ? 'Updating...'
                            : ct.status === 'ACTIVE'
                            ? 'Deactivate'
                            : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className={styles.emptyState}>
                    No cities match the selected filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {!loading && !error && (
          <div className={styles.paginationBar}>
            <div className={styles.paginationInfo}>
              Showing{' '}
              {filteredCities.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}{' '}
              to {Math.min(currentPage * pageSize, filteredCities.length)} of{' '}
              {filteredCities.length} cities
            </div>
            <div className={styles.paginationControls}>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </Button>
              <span
                style={{
                  fontSize: 'var(--font-size-md)',
                  fontWeight: 600,
                  color: 'var(--color-text-secondary)',
                }}
              >
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
