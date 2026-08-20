/**
 * @file Admin/State/Index.jsx
 * @description State Location Master interface for SyncStays platform.
 * Connected strictly to backend endpoints:
 * - GET /api/state
 * - PUT /api/state
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Button from '@components/Button/Button';
import Badge from '@components/Badge/Badge';
import Toast from '@components/Toast/Toast';
import stateService from '@services/stateService';
import styles from './Index.module.css';

export default function AdminStatePage() {
  // Real Backend States & Countries Data
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState(null);

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('ALL');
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
   * Fetch states from backend GET /api/state
   */
  const fetchStates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        getAllState: 'true',
        countryData: 'true',
        ...(countryFilter !== 'ALL' ? { countryId: countryFilter } : {}),
      };

      const response = await stateService.getAll(params);

      // Extract data array robustly based on backend response shape
      let statesData = [];
      if (Array.isArray(response?.data)) {
        statesData = response.data;
      } else if (response?.data && Array.isArray(response.data.states)) {
        statesData = response.data.states;
      } else if (response?.data && Array.isArray(response.data.data)) {
        statesData = response.data.data;
      } else if (Array.isArray(response)) {
        statesData = response;
      }

      // Map backend fields to UI row structure
      const normalizedStates = statesData.map((item, index) => {
        const id = item.id || item._id || `st-${index}`;
        const name = item.name || item.stateName || 'Untitled State';
        const code =
          item.code ||
          item.stateCode ||
          (name ? name.substring(0, 3).toUpperCase() : 'ST');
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
          countryId,
          countryName,
          status,
          rawItem: item,
        };
      });

      setStates(normalizedStates);
    } catch (err) {
      console.error('API Error fetching states:', err);
      setError(
        err.message || 'Failed to communicate with backend server (http://localhost:5000).'
      );
    } finally {
      setLoading(false);
    }
  }, [countryFilter]);

  useEffect(() => {
    fetchStates();
  }, [fetchStates]);

  // Derived list of unique countries for dropdown filter
  const uniqueCountries = useMemo(() => {
    const map = {};
    states.forEach((s) => {
      if (s.countryId) {
        map[s.countryId] = s.countryName || s.countryId;
      }
    });
    return Object.entries(map).map(([id, name]) => ({ id, name }));
  }, [states]);

  // Filtered & Searched Data
  const filteredStates = useMemo(() => {
    return states.filter((st) => {
      const matchesSearch =
        st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        st.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCountry =
        countryFilter === 'ALL' || st.countryId === countryFilter;
      const matchesStatus =
        statusFilter === 'ALL' || st.status === statusFilter;
      return matchesSearch && matchesCountry && matchesStatus;
    });
  }, [states, searchQuery, countryFilter, statusFilter]);

  // Paginated Data
  const totalPages = Math.ceil(filteredStates.length / pageSize) || 1;
  const paginatedStates = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredStates.slice(start, start + pageSize);
  }, [filteredStates, currentPage, pageSize]);

  /**
   * Handle Status Toggle Action (Connected to PUT /api/state with body { ids: [id] })
   */
  const handleToggleStatus = async (stateItem) => {
    setUpdatingId(stateItem.id);
    try {
      const response = await stateService.updateStatus([stateItem.id]);

      showToast(
        response?.message || `State status updated for "${stateItem.name}".`,
        'success'
      );

      // Refresh State data directly from GET /api/state
      await fetchStates();
    } catch (err) {
      console.error('API Error updating state status:', err);
      showToast(
        err.message || 'Failed to update state status on the server.',
        'error'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className={styles.page} data-testid="admin-state-page">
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
          <h1 className={styles.title}>State Location Master</h1>
          <p className={styles.subtitle}>
            Manage state reference data and activation status.
          </p>
        </div>
      </header>

      {/* Controls Bar: Search, Country & Status Filter */}
      <div className={styles.controlsBar}>
        <div className={styles.searchGroup}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by state name or code..."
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
              <label className={styles.filterLabel} htmlFor="country-filter">
                Country:
              </label>
              <select
                id="country-filter"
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

          <label className={styles.filterLabel} htmlFor="status-filter">
            Status:
          </label>
          <select
            id="status-filter"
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

      {/* State Table Card */}
      <div className={styles.tableCard}>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>State Code</th>
                <th className={styles.th}>State Name</th>
                <th className={styles.th}>Country</th>
                <th className={styles.th}>Status</th>
                <th className={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className={styles.emptyState}>
                    Fetching state reference data from backend (http://localhost:5000/api/state)...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className={styles.emptyState}>
                    <div style={{ color: 'var(--color-error)', marginBottom: 'var(--space-sm)' }}>
                      ⚠️ {error}
                    </div>
                    <Button variant="secondary" size="sm" onClick={fetchStates}>
                      Retry Connection
                    </Button>
                  </td>
                </tr>
              ) : paginatedStates.length > 0 ? (
                paginatedStates.map((st) => (
                  <tr key={st.id} className={styles.tr}>
                    <td className={styles.td}>
                      <span className={styles.codeBadge}>{st.code}</span>
                    </td>
                    <td className={styles.td}>
                      <span className={styles.stateName}>{st.name}</span>
                    </td>
                    <td className={styles.td}>
                      {st.countryName ? (
                        <span style={{ fontWeight: 600, color: 'var(--color-primary-dark)' }}>
                          {st.countryName}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--color-text-muted)' }}>
                          {st.countryId || 'Global'}
                        </span>
                      )}
                    </td>
                    <td className={styles.td}>
                      <Badge
                        variant={
                          st.status === 'ACTIVE' ? 'in-house' : 'checked-out'
                        }
                      >
                        {st.status}
                      </Badge>
                    </td>
                    <td className={styles.td}>
                      <div className={styles.actionsCell}>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={updatingId === st.id}
                          onClick={() => handleToggleStatus(st)}
                        >
                          {updatingId === st.id
                            ? 'Updating...'
                            : st.status === 'ACTIVE'
                            ? 'Deactivate'
                            : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className={styles.emptyState}>
                    No states match the selected filter criteria.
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
              {filteredStates.length === 0
                ? 0
                : (currentPage - 1) * pageSize + 1}{' '}
              to {Math.min(currentPage * pageSize, filteredStates.length)} of{' '}
              {filteredStates.length} states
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
