/**
 * @file Admin/RBAC/Index.jsx
 * @description Module & Submodule Management interface for SyncStays platform.
 * Fully connected to live backend APIs:
 * - Module APIs: GET, POST, PUT, DELETE /api/module
 * - Submodule APIs: GET, POST, PUT, DELETE /api/sub-module
 */
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Button from '@components/Button/Button';
import Badge from '@components/Badge/Badge';
import Modal from '@components/Modal/Modal';
import ConfirmationModal from '@components/ConfirmationModal/ConfirmationModal';
import Toast from '@components/Toast/Toast';
import moduleService from '@services/moduleService';
import submoduleService from '@services/submoduleService';
import styles from './Index.module.css';

export default function AdminRBACPage() {
  // Navigation Tab State
  const [activeTab, setActiveTab] = useState('MODULES'); // 'MODULES' | 'SUBMODULES'

  // ==========================================
  // MODULES DOMAIN STATE
  // ==========================================
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [deletingModule, setDeletingModule] = useState(null);
  const [managingSubmodulesModule, setManagingSubmodulesModule] = useState(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    status: 'ACTIVE',
  });

  const [newSubmoduleName, setNewSubmoduleName] = useState('');

  // ==========================================
  // SUBMODULES DOMAIN STATE
  // ==========================================
  const [submodules, setSubmodules] = useState([]);
  const [submodulesLoading, setSubmodulesLoading] = useState(true);
  const [submodulesError, setSubmodulesError] = useState(null);

  const [subSearchQuery, setSubSearchQuery] = useState('');
  const [subModuleFilter, setSubModuleFilter] = useState('ALL');
  const [subStatusFilter, setSubStatusFilter] = useState('ALL');
  const [subCurrentPage, setSubCurrentPage] = useState(1);
  const subPageSize = 5;

  const [isSubAddModalOpen, setIsSubAddModalOpen] = useState(false);
  const [editingSubmodule, setEditingSubmodule] = useState(null);
  const [deletingSubmodule, setDeletingSubmodule] = useState(null);

  const [subFormData, setSubFormData] = useState({
    moduleId: '',
    code: '',
    name: '',
    description: '',
    status: 'ACTIVE',
  });

  // Global Toast State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  /**
   * Fetch modules from backend GET /api/module
   */
  const fetchModules = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await moduleService.getAll();

      let modulesData = [];
      if (Array.isArray(response?.data)) {
        modulesData = response.data;
      } else if (response?.data && Array.isArray(response.data.modules)) {
        modulesData = response.data.modules;
      } else if (response?.data && Array.isArray(response.data.data)) {
        modulesData = response.data.data;
      } else if (Array.isArray(response)) {
        modulesData = response;
      }

      const normalizedModules = modulesData.map((item, index) => {
        const id = item.id || item._id || `mod-${index}`;
        const code =
          item.code ||
          item.moduleCode ||
          (item.name ? item.name.substring(0, 5).toUpperCase() : 'MOD');
        const name = item.name || item.title || item.moduleName || 'Untitled Module';
        const description = item.description || item.desc || '';

        let subModules = [];
        if (Array.isArray(item.subModules)) {
          subModules = item.subModules.map((sm) =>
            typeof sm === 'string' ? sm : sm.name || sm.code || ''
          );
        } else if (Array.isArray(item.submodules)) {
          subModules = item.submodules.map((sm) =>
            typeof sm === 'string' ? sm : sm.name || sm.code || ''
          );
        }

        const status =
          item.status === 'INACTIVE' || item.isActive === false
            ? 'INACTIVE'
            : 'ACTIVE';

        return {
          id,
          code,
          name,
          description,
          subModules: subModules.filter(Boolean),
          status,
          rawItem: item,
        };
      });

      setModules(normalizedModules);
    } catch (err) {
      console.error('API Error fetching modules:', err);
      setError(
        err.message || 'Failed to communicate with backend server (http://localhost:5000).'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Fetch submodules from backend GET /api/sub-module
   */
  const fetchSubmodules = useCallback(async () => {
    setSubmodulesLoading(true);
    setSubmodulesError(null);
    try {
      const response = await submoduleService.getAll();

      let submodulesData = [];
      if (Array.isArray(response?.data)) {
        submodulesData = response.data;
      } else if (response?.data && Array.isArray(response.data.submodules)) {
        submodulesData = response.data.submodules;
      } else if (response?.data && Array.isArray(response.data.data)) {
        submodulesData = response.data.data;
      } else if (Array.isArray(response)) {
        submodulesData = response;
      }

      const normalizedSubmodules = submodulesData.map((item, index) => {
        const id = item.id || item._id || `sub-${index}`;
        const code =
          item.code ||
          item.subModuleCode ||
          (item.name ? item.name.substring(0, 5).toUpperCase() : 'SUB');
        const name = item.name || item.title || item.subModuleName || 'Untitled Submodule';
        const description = item.description || item.desc || '';
        const moduleId =
          item.moduleId ||
          item.module?.id ||
          (typeof item.module === 'string' ? item.module : '');
        const moduleObj = typeof item.module === 'object' ? item.module : null;

        const status =
          item.status === 'INACTIVE' || item.isActive === false
            ? 'INACTIVE'
            : 'ACTIVE';

        return {
          id,
          code,
          name,
          description,
          moduleId,
          moduleObj,
          status,
          rawItem: item,
        };
      });

      setSubmodules(normalizedSubmodules);
    } catch (err) {
      console.error('API Error fetching submodules:', err);
      setSubmodulesError(
        err.message || 'Failed to communicate with backend server (http://localhost:5000).'
      );
    } finally {
      setSubmodulesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModules();
    fetchSubmodules();
  }, [fetchModules, fetchSubmodules]);

  // Lookup map for Module ID -> Name & Code
  const modulesMap = useMemo(() => {
    const map = {};
    modules.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [modules]);

  // ==========================================
  // MODULES FILTERING & PAGINATION
  // ==========================================
  const filteredModules = useMemo(() => {
    return modules.filter((mod) => {
      const matchesSearch =
        mod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        mod.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === 'ALL' || mod.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [modules, searchQuery, statusFilter]);

  const totalPages = Math.ceil(filteredModules.length / pageSize) || 1;
  const paginatedModules = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredModules.slice(start, start + pageSize);
  }, [filteredModules, currentPage, pageSize]);

  // ==========================================
  // SUBMODULES FILTERING & PAGINATION
  // ==========================================
  const filteredSubmodules = useMemo(() => {
    return submodules.filter((sub) => {
      const matchesSearch =
        sub.name.toLowerCase().includes(subSearchQuery.toLowerCase()) ||
        sub.code.toLowerCase().includes(subSearchQuery.toLowerCase());
      const matchesModule =
        subModuleFilter === 'ALL' || sub.moduleId === subModuleFilter;
      const matchesStatus =
        subStatusFilter === 'ALL' || sub.status === subStatusFilter;
      return matchesSearch && matchesModule && matchesStatus;
    });
  }, [submodules, subSearchQuery, subModuleFilter, subStatusFilter]);

  const subTotalPages = Math.ceil(filteredSubmodules.length / subPageSize) || 1;
  const paginatedSubmodules = useMemo(() => {
    const start = (subCurrentPage - 1) * subPageSize;
    return filteredSubmodules.slice(start, start + subPageSize);
  }, [filteredSubmodules, subCurrentPage, subPageSize]);

  // ==========================================
  // MODULES CRUD HANDLERS
  // ==========================================
  const handleOpenAddModal = () => {
    setFormData({
      code: '',
      name: '',
      description: '',
      status: 'ACTIVE',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (mod) => {
    setEditingModule(mod);
    setFormData({
      code: mod.code || '',
      name: mod.name || '',
      description: mod.description || '',
      status: mod.status || 'ACTIVE',
    });
  };

  const handleSaveModule = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Module name is required.', 'error');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      ...(formData.code.trim() ? { code: formData.code.toUpperCase().trim() } : {}),
      ...(formData.status ? { status: formData.status } : {}),
    };

    try {
      if (editingModule) {
        const response = await moduleService.update(editingModule.id, payload);
        showToast(
          response?.message || `Module "${formData.name}" updated successfully.`,
          'success'
        );
        setEditingModule(null);
        setFormData({ code: '', name: '', description: '', status: 'ACTIVE' });
        await fetchModules();
      } else {
        const response = await moduleService.create(payload);
        showToast(
          response?.message || `Module "${formData.name}" created successfully.`,
          'success'
        );
        setIsAddModalOpen(false);
        setFormData({ code: '', name: '', description: '', status: 'ACTIVE' });
        await fetchModules();
      }
    } catch (err) {
      console.error(
        `API Error ${editingModule ? 'updating' : 'creating'} module:`,
        err
      );
      showToast(
        err.message ||
          `Failed to ${editingModule ? 'update' : 'create'} module on the server.`,
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingModule) return;
    setIsSubmitting(true);
    try {
      const response = await moduleService.delete(deletingModule.id);
      showToast(
        response?.message || `Module "${deletingModule.name}" deleted successfully.`,
        'success'
      );
      setDeletingModule(null);
      await fetchModules();
    } catch (err) {
      console.error('API Error deleting module:', err);
      showToast(
        err.message || 'Failed to delete module on the server.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Manage Submodules popup per module
  const handleAddSubmoduleTag = (e) => {
    e.preventDefault();
    if (!newSubmoduleName.trim() || !managingSubmodulesModule) return;

    setModules((prev) =>
      prev.map((mod) =>
        mod.id === managingSubmodulesModule.id
          ? {
              ...mod,
              subModules: [...mod.subModules, newSubmoduleName.trim()],
            }
          : mod
      )
    );

    setManagingSubmodulesModule((prev) =>
      prev
        ? {
            ...prev,
            subModules: [...prev.subModules, newSubmoduleName.trim()],
          }
        : null
    );

    setNewSubmoduleName('');
    showToast('Submodule tag added (UI level).');
  };

  const handleRemoveSubmoduleTag = (subName) => {
    if (!managingSubmodulesModule) return;

    setModules((prev) =>
      prev.map((mod) =>
        mod.id === managingSubmodulesModule.id
          ? {
              ...mod,
              subModules: mod.subModules.filter((s) => s !== subName),
            }
          : mod
      )
    );

    setManagingSubmodulesModule((prev) =>
      prev
        ? {
            ...prev,
            subModules: prev.subModules.filter((s) => s !== subName),
          }
        : null
    );
    showToast('Submodule tag removed (UI level).');
  };

  // Switch to Submodules tab with optional module filter
  const handleNavigateToSubmodules = (mod) => {
    setSubModuleFilter(mod.id);
    setActiveTab('SUBMODULES');
  };

  // ==========================================
  // SUBMODULES CRUD HANDLERS
  // ==========================================
  const handleOpenSubAddModal = () => {
    const defaultModuleId =
      modules.length > 0 ? modules[0].id : '';
    setSubFormData({
      moduleId: subModuleFilter !== 'ALL' ? subModuleFilter : defaultModuleId,
      code: '',
      name: '',
      description: '',
      status: 'ACTIVE',
    });
    setIsSubAddModalOpen(true);
  };

  const handleOpenSubEditModal = (sub) => {
    setEditingSubmodule(sub);
    setSubFormData({
      moduleId: sub.moduleId || (modules.length > 0 ? modules[0].id : ''),
      code: sub.code || '',
      name: sub.name || '',
      description: sub.description || '',
      status: sub.status || 'ACTIVE',
    });
  };

  const handleSaveSubmodule = async (e) => {
    e.preventDefault();
    if (!subFormData.name.trim()) {
      showToast('Submodule name is required.', 'error');
      return;
    }
    if (!subFormData.moduleId) {
      showToast('Parent Module selection is required.', 'error');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      name: subFormData.name.trim(),
      description: subFormData.description.trim(),
      moduleId: subFormData.moduleId,
      ...(subFormData.code.trim() ? { code: subFormData.code.toUpperCase().trim() } : {}),
      ...(subFormData.status ? { status: subFormData.status } : {}),
    };

    try {
      if (editingSubmodule) {
        const response = await submoduleService.update(editingSubmodule.id, payload);
        showToast(
          response?.message || `Submodule "${subFormData.name}" updated successfully.`,
          'success'
        );
        setEditingSubmodule(null);
        setSubFormData({
          moduleId: '',
          code: '',
          name: '',
          description: '',
          status: 'ACTIVE',
        });
        await fetchSubmodules();
      } else {
        const response = await submoduleService.create(payload);
        showToast(
          response?.message || `Submodule "${subFormData.name}" created successfully.`,
          'success'
        );
        setIsSubAddModalOpen(false);
        setSubFormData({
          moduleId: '',
          code: '',
          name: '',
          description: '',
          status: 'ACTIVE',
        });
        await fetchSubmodules();
      }
    } catch (err) {
      console.error(
        `API Error ${editingSubmodule ? 'updating' : 'creating'} submodule:`,
        err
      );
      showToast(
        err.message ||
          `Failed to ${editingSubmodule ? 'update' : 'create'} submodule on the server.`,
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubmoduleConfirm = async () => {
    if (!deletingSubmodule) return;
    setIsSubmitting(true);
    try {
      const response = await submoduleService.delete(deletingSubmodule.id);
      showToast(
        response?.message || `Submodule "${deletingSubmodule.name}" deleted successfully.`,
        'success'
      );
      setDeletingSubmodule(null);
      await fetchSubmodules();
    } catch (err) {
      console.error('API Error deleting submodule:', err);
      showToast(
        err.message || 'Failed to delete submodule on the server.',
        'error'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.page} data-testid="admin-rbac-page">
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
          <h1 className={styles.title}>Module & Submodule Management</h1>
          <p className={styles.subtitle}>
            Configure system modules, submodules, and domain permissions.
          </p>
        </div>
        <div>
          {activeTab === 'MODULES' ? (
            <Button variant="primary" onClick={handleOpenAddModal}>
              + Add Module
            </Button>
          ) : (
            <Button variant="primary" onClick={handleOpenSubAddModal}>
              + Add Submodule
            </Button>
          )}
        </div>
      </header>

      {/* Tab Navigation Container */}
      <div className={styles.tabContainer}>
        <button
          className={`${styles.tabButton} ${
            activeTab === 'MODULES' ? styles.tabButtonActive : ''
          }`}
          onClick={() => setActiveTab('MODULES')}
        >
          📦 Modules Management ({modules.length})
        </button>
        <button
          className={`${styles.tabButton} ${
            activeTab === 'SUBMODULES' ? styles.tabButtonActive : ''
          }`}
          onClick={() => setActiveTab('SUBMODULES')}
        >
          🧩 Submodules Management ({submodules.length})
        </button>
      </div>

      {/* ========================================== */}
      {/* TAB 1: MODULES MANAGEMENT VIEW            */}
      {/* ========================================== */}
      {activeTab === 'MODULES' && (
        <>
          {/* Controls Bar: Search & Status Filter */}
          <div className={styles.controlsBar}>
            <div className={styles.searchGroup}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by module name or code..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div className={styles.filterGroup}>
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

          {/* Module Table Card */}
          <div className={styles.tableCard}>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Module Code</th>
                    <th className={styles.th}>Module Name</th>
                    <th className={styles.th}>Description</th>
                    <th className={styles.th}>Associated Submodules</th>
                    <th className={styles.th}>Status</th>
                    <th className={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        Fetching modules from backend (http://localhost:5000/api/module)...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        <div style={{ color: 'var(--color-error)', marginBottom: 'var(--space-sm)' }}>
                          ⚠️ {error}
                        </div>
                        <Button variant="secondary" size="sm" onClick={fetchModules}>
                          Retry Connection
                        </Button>
                      </td>
                    </tr>
                  ) : paginatedModules.length > 0 ? (
                    paginatedModules.map((mod) => (
                      <tr key={mod.id} className={styles.tr}>
                        <td className={styles.td}>
                          <span className={styles.codeBadge}>{mod.code}</span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.moduleName}>{mod.name}</span>
                        </td>
                        <td className={styles.td}>
                          <span className={styles.description}>
                            {mod.description || 'No description provided.'}
                          </span>
                        </td>
                        <td className={styles.td}>
                          <div className={styles.submoduleTags}>
                            {mod.subModules && mod.subModules.length > 0 ? (
                              mod.subModules.map((sub, idx) => (
                                <span key={idx} className={styles.submoduleTag}>
                                  {sub}
                                </span>
                              ))
                            ) : (
                              <span style={{ color: 'var(--color-text-muted)' }}>
                                No submodules
                              </span>
                            )}
                          </div>
                        </td>
                        <td className={styles.td}>
                          <Badge
                            variant={
                              mod.status === 'ACTIVE' ? 'in-house' : 'checked-out'
                            }
                          >
                            {mod.status}
                          </Badge>
                        </td>
                        <td className={styles.td}>
                          <div className={styles.actionsCell}>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleOpenEditModal(mod)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleNavigateToSubmodules(mod)}
                            >
                              Submodules ({mod.subModules?.length || 0})
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              style={{ color: 'var(--color-error)' }}
                              onClick={() => setDeletingModule(mod)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        No modules match the selected filter criteria.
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
                  {filteredModules.length === 0
                    ? 0
                    : (currentPage - 1) * pageSize + 1}{' '}
                  to {Math.min(currentPage * pageSize, filteredModules.length)} of{' '}
                  {filteredModules.length} modules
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
        </>
      )}

      {/* ========================================== */}
      {/* TAB 2: SUBMODULES MANAGEMENT VIEW         */}
      {/* ========================================== */}
      {activeTab === 'SUBMODULES' && (
        <>
          {/* Controls Bar: Search, Parent Module & Status Filters */}
          <div className={styles.controlsBar}>
            <div className={styles.searchGroup}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search by submodule name or code..."
                value={subSearchQuery}
                onChange={(e) => {
                  setSubSearchQuery(e.target.value);
                  setSubCurrentPage(1);
                }}
              />
            </div>
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel} htmlFor="sub-module-filter">
                Parent Module:
              </label>
              <select
                id="sub-module-filter"
                className={styles.filterSelect}
                value={subModuleFilter}
                onChange={(e) => {
                  setSubModuleFilter(e.target.value);
                  setSubCurrentPage(1);
                }}
              >
                <option value="ALL">All Parent Modules</option>
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.code})
                  </option>
                ))}
              </select>

              <label className={styles.filterLabel} htmlFor="sub-status-filter">
                Status:
              </label>
              <select
                id="sub-status-filter"
                className={styles.filterSelect}
                value={subStatusFilter}
                onChange={(e) => {
                  setSubStatusFilter(e.target.value);
                  setSubCurrentPage(1);
                }}
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          {/* Submodules Table Card */}
          <div className={styles.tableCard}>
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Submodule Code</th>
                    <th className={styles.th}>Submodule Name</th>
                    <th className={styles.th}>Parent Module</th>
                    <th className={styles.th}>Description</th>
                    <th className={styles.th}>Status</th>
                    <th className={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {submodulesLoading ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        Fetching submodules from backend (http://localhost:5000/api/sub-module)...
                      </td>
                    </tr>
                  ) : submodulesError ? (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        <div style={{ color: 'var(--color-error)', marginBottom: 'var(--space-sm)' }}>
                          ⚠️ {submodulesError}
                        </div>
                        <Button variant="secondary" size="sm" onClick={fetchSubmodules}>
                          Retry Connection
                        </Button>
                      </td>
                    </tr>
                  ) : paginatedSubmodules.length > 0 ? (
                    paginatedSubmodules.map((sub) => {
                      const parentMod = modulesMap[sub.moduleId] || sub.moduleObj;
                      return (
                        <tr key={sub.id} className={styles.tr}>
                          <td className={styles.td}>
                            <span className={styles.codeBadge}>{sub.code}</span>
                          </td>
                          <td className={styles.td}>
                            <span className={styles.moduleName}>{sub.name}</span>
                          </td>
                          <td className={styles.td}>
                            {parentMod ? (
                              <span
                                style={{
                                  fontWeight: 600,
                                  color: 'var(--color-primary-dark)',
                                }}
                              >
                                {parentMod.name || parentMod.title} ({parentMod.code || 'MOD'})
                              </span>
                            ) : (
                              <span style={{ color: 'var(--color-text-muted)' }}>
                                {sub.moduleId ? `Module ID: ${sub.moduleId}` : 'Unassigned'}
                              </span>
                            )}
                          </td>
                          <td className={styles.td}>
                            <span className={styles.description}>
                              {sub.description || 'No description provided.'}
                            </span>
                          </td>
                          <td className={styles.td}>
                            <Badge
                              variant={
                                sub.status === 'ACTIVE' ? 'in-house' : 'checked-out'
                              }
                            >
                              {sub.status}
                            </Badge>
                          </td>
                          <td className={styles.td}>
                            <div className={styles.actionsCell}>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => handleOpenSubEditModal(sub)}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                style={{ color: 'var(--color-error)' }}
                                onClick={() => setDeletingSubmodule(sub)}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className={styles.emptyState}>
                        No submodules match the selected filter criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Submodule Pagination Bar */}
            {!submodulesLoading && !submodulesError && (
              <div className={styles.paginationBar}>
                <div className={styles.paginationInfo}>
                  Showing{' '}
                  {filteredSubmodules.length === 0
                    ? 0
                    : (subCurrentPage - 1) * subPageSize + 1}{' '}
                  to {Math.min(subCurrentPage * subPageSize, filteredSubmodules.length)} of{' '}
                  {filteredSubmodules.length} submodules
                </div>
                <div className={styles.paginationControls}>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={subCurrentPage <= 1}
                    onClick={() => setSubCurrentPage((prev) => Math.max(prev - 1, 1))}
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
                    Page {subCurrentPage} of {subTotalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={subCurrentPage >= subTotalPages}
                    onClick={() =>
                      setSubCurrentPage((prev) => Math.min(prev + 1, subTotalPages))
                    }
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ========================================== */}
      {/* MODALS SECTION                            */}
      {/* ========================================== */}

      {/* Add / Edit Module Modal */}
      <Modal
        isOpen={isAddModalOpen || !!editingModule}
        onClose={() => {
          if (isSubmitting) return;
          setIsAddModalOpen(false);
          setEditingModule(null);
        }}
        title={editingModule ? `Edit Module: ${editingModule.name}` : 'Add New Module'}
        footer={
          <>
            <Button
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => {
                setIsAddModalOpen(false);
                setEditingModule(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting}
              onClick={handleSaveModule}
            >
              {isSubmitting
                ? 'Saving...'
                : editingModule
                ? 'Save Changes'
                : 'Create Module'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveModule} className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Module Code</label>
            <input
              type="text"
              className={styles.formInput}
              placeholder="e.g. HOTEL, RESTAURANT"
              value={formData.code}
              disabled={isSubmitting}
              onChange={(e) =>
                setFormData({ ...formData, code: e.target.value })
              }
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Module Name *</label>
            <input
              type="text"
              className={styles.formInput}
              placeholder="e.g. Hotel Management"
              value={formData.name}
              disabled={isSubmitting}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Description</label>
            <textarea
              className={styles.formTextarea}
              placeholder="Describe the responsibilities and scope of this module..."
              value={formData.description}
              disabled={isSubmitting}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Status *</label>
            <select
              className={styles.formSelect}
              value={formData.status}
              disabled={isSubmitting}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Module Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deletingModule}
        onClose={() => {
          if (isSubmitting) return;
          setDeletingModule(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Module"
        message={`Are you sure you want to delete module "${deletingModule?.name}" (${deletingModule?.code})?`}
        isDestructive={true}
      />

      {/* Add / Edit Submodule Modal */}
      <Modal
        isOpen={isSubAddModalOpen || !!editingSubmodule}
        onClose={() => {
          if (isSubmitting) return;
          setIsSubAddModalOpen(false);
          setEditingSubmodule(null);
        }}
        title={
          editingSubmodule
            ? `Edit Submodule: ${editingSubmodule.name}`
            : 'Add New Submodule'
        }
        footer={
          <>
            <Button
              variant="ghost"
              disabled={isSubmitting}
              onClick={() => {
                setIsSubAddModalOpen(false);
                setEditingSubmodule(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={isSubmitting}
              onClick={handleSaveSubmodule}
            >
              {isSubmitting
                ? 'Saving...'
                : editingSubmodule
                ? 'Save Changes'
                : 'Create Submodule'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveSubmodule} className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Parent Module *</label>
            <select
              className={styles.formSelect}
              value={subFormData.moduleId}
              disabled={isSubmitting}
              onChange={(e) =>
                setSubFormData({ ...subFormData, moduleId: e.target.value })
              }
              required
            >
              <option value="">Select Parent Module...</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code})
                </option>
              ))}
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Submodule Code</label>
            <input
              type="text"
              className={styles.formInput}
              placeholder="e.g. BOOKINGS, ROOMS"
              value={subFormData.code}
              disabled={isSubmitting}
              onChange={(e) =>
                setSubFormData({ ...subFormData, code: e.target.value })
              }
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Submodule Name *</label>
            <input
              type="text"
              className={styles.formInput}
              placeholder="e.g. Bookings Management"
              value={subFormData.name}
              disabled={isSubmitting}
              onChange={(e) =>
                setSubFormData({ ...subFormData, name: e.target.value })
              }
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Description</label>
            <textarea
              className={styles.formTextarea}
              placeholder="Describe the responsibilities and scope of this submodule..."
              value={subFormData.description}
              disabled={isSubmitting}
              onChange={(e) =>
                setSubFormData({ ...subFormData, description: e.target.value })
              }
            />
          </div>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Status *</label>
            <select
              className={styles.formSelect}
              value={subFormData.status}
              disabled={isSubmitting}
              onChange={(e) =>
                setSubFormData({ ...subFormData, status: e.target.value })
              }
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Delete Submodule Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deletingSubmodule}
        onClose={() => {
          if (isSubmitting) return;
          setDeletingSubmodule(null);
        }}
        onConfirm={handleDeleteSubmoduleConfirm}
        title="Delete Submodule"
        message={`Are you sure you want to delete submodule "${deletingSubmodule?.name}" (${deletingSubmodule?.code})?`}
        isDestructive={true}
      />

      {/* Manage Submodules Tag Modal (from Module row action) */}
      <Modal
        isOpen={!!managingSubmodulesModule}
        onClose={() => setManagingSubmodulesModule(null)}
        title={`Submodules — ${managingSubmodulesModule?.name || ''}`}
        footer={
          <Button
            variant="primary"
            onClick={() => setManagingSubmodulesModule(null)}
          >
            Done
          </Button>
        }
      >
        <div>
          <form onSubmit={handleAddSubmoduleTag} className={styles.searchGroup}>
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Add new submodule tag..."
              value={newSubmoduleName}
              onChange={(e) => setNewSubmoduleName(e.target.value)}
            />
            <Button variant="secondary" size="sm" type="submit">
              + Add
            </Button>
          </form>

          <div className={styles.submoduleManageList}>
            {managingSubmodulesModule?.subModules &&
            managingSubmodulesModule.subModules.length > 0 ? (
              managingSubmodulesModule.subModules.map((sub, idx) => (
                <div key={idx} className={styles.submoduleItem}>
                  <span>{sub}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    style={{ color: 'var(--color-error)' }}
                    onClick={() => handleRemoveSubmoduleTag(sub)}
                  >
                    Remove
                  </Button>
                </div>
              ))
            ) : (
              <p
                style={{
                  color: 'var(--color-text-muted)',
                  fontSize: 'var(--font-size-md)',
                  textAlign: 'center',
                  margin: 'var(--space-md) 0',
                }}
              >
                No submodule tags attached.
              </p>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
