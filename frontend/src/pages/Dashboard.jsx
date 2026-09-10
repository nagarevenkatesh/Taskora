import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Navbar from '../components/Navbar.jsx';
import StatsCard from '../components/StatsCard.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskModal from '../components/TaskModal.jsx';
import DeleteConfirmModal from '../components/DeleteConfirmModal.jsx';
import FilterBar from '../components/FilterBar.jsx';
import Pagination from '../components/Pagination.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../services/api.js';

export const Dashboard = () => {
  const toast = useToast();

  // Global metrics state
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    completed: 0,
    low: 0,
    medium: 0,
    high: 0,
    overdue: 0,
  });

  // Task list and pagination states
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 6,
    total: 0,
    pages: 1,
  });

  // Query and filter states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortKey, setSortKey] = useState('newest');
  const [page, setPage] = useState(1);
  const limit = 6;

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [error, setError] = useState('');

  // Modal states for Create/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete confirmation modal states
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Determine if any filters are actively applied
  const isFiltered = useMemo(() => {
    return Boolean(search.trim() || status || priority || sortKey !== 'newest');
  }, [search, status, priority, sortKey]);

  // Fetch Dashboard Stats
  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get('/tasks/stats');
      if (res.data && res.data.data) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('[Taskora] Error fetching stats:', err);
    }
  }, []);

  // Fetch Tasks with active search, filters, sorting & pagination
  const fetchTasks = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setTasksLoading(true);
      }
      setError('');

      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (status) params.append('status', status);
      if (priority) params.append('priority', priority);

      let sortBy = 'createdAt';
      let order = 'desc';

      switch (sortKey) {
        case 'oldest':
          sortBy = 'createdAt';
          order = 'asc';
          break;
        case 'title_asc':
          sortBy = 'title';
          order = 'asc';
          break;
        case 'title_desc':
          sortBy = 'title';
          order = 'desc';
          break;
        case 'due_asc':
          sortBy = 'dueDate';
          order = 'asc';
          break;
        case 'due_desc':
          sortBy = 'dueDate';
          order = 'desc';
          break;
        case 'priority_desc':
          sortBy = 'priority';
          order = 'desc';
          break;
        case 'status_asc':
          sortBy = 'status';
          order = 'asc';
          break;
        default:
          sortBy = 'createdAt';
          order = 'desc';
      }

      params.append('sortBy', sortBy);
      params.append('order', order);
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const res = await api.get(`/tasks?${params.toString()}`);

      if (res.data && res.data.data) {
        const payload = res.data.data;
        setTasks(payload.tasks || []);
        if (payload.pagination) {
          setPagination(payload.pagination);
        }
      }
    } catch (err) {
      console.error('[Taskora] Error fetching tasks:', err);
      const msg = err.customMessage || err.message || 'Failed to retrieve tasks. Please try again.';
      setError(msg);
      toast.error(msg);
    } finally {
      if (isInitial) {
        setLoading(false);
      } else {
        setTasksLoading(false);
      }
    }
  }, [search, status, priority, sortKey, page, limit, toast]);

  // Initial load
  useEffect(() => {
    fetchStats();
    fetchTasks(true);
  }, [fetchStats]); // eslint-disable-line react-hooks/exhaustive-deps

  // Subsequent loads when query parameters change
  useEffect(() => {
    fetchTasks(false);
  }, [fetchTasks]);

  // Filter change handlers
  const handleSearchChange = useCallback((value) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleStatusChange = useCallback((value) => {
    setStatus(value);
    setPage(1);
  }, []);

  const handlePriorityChange = useCallback((value) => {
    setPriority(value);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((value) => {
    setSortKey(value);
    setPage(1);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearch('');
    setStatus('');
    setPriority('');
    setSortKey('newest');
    setPage(1);
    toast.info('Filters have been reset.');
  }, [toast]);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 380, behavior: 'smooth' });
  }, []);

  // Modal open handlers
  const handleOpenCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (!isSubmitting) {
      setIsModalOpen(false);
      setEditingTask(null);
    }
  };

  // Submit Handler: Create & Edit Task
  const handleFormSubmit = async (taskPayload) => {
    try {
      setIsSubmitting(true);

      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, taskPayload);
        toast.success('Task updated successfully!');
      } else {
        await api.post('/tasks', taskPayload);
        toast.success('Task created successfully!');
      }

      setIsModalOpen(false);
      setEditingTask(null);
      await Promise.all([fetchStats(), fetchTasks(false)]);
    } catch (err) {
      console.error('[Taskora] Task mutation error:', err);
      const msg = err.customMessage || err.message || 'Failed to save task. Please check input values.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Handlers
  const handleOpenDeleteModal = (task) => {
    setTaskToDelete(task);
  };

  const handleCloseDeleteModal = () => {
    if (!isDeleting) {
      setTaskToDelete(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;

    try {
      setIsDeleting(true);

      await api.delete(`/tasks/${taskToDelete._id}`);
      toast.success('Task deleted successfully!');
      setTaskToDelete(null);

      // If deleting the last item on a page > 1, adjust page
      if (tasks.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      }

      await Promise.all([fetchStats(), fetchTasks(false)]);
    } catch (err) {
      console.error('[Taskora] Task deletion error:', err);
      const msg = err.customMessage || err.message || 'Failed to delete task.';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Navbar />

      <main className="dashboard-content">
        {/* Header Section */}
        <div className="dashboard-header-section">
          <div>
            <h1 className="dashboard-title">Task Dashboard</h1>
            <p className="dashboard-subtitle">
              Manage your tasks, track real-time progress, and meet your deadlines
            </p>
          </div>
          <button
            id="add-task-btn"
            className="btn-primary btn-add-task"
            onClick={handleOpenCreateModal}
            aria-label="Create a new task"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add Task</span>
          </button>
        </div>

        {error && (
          <div className="alert-error" role="alert" style={{ marginBottom: '24px' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div style={{ flex: 1 }}>
              <p>{error}</p>
            </div>
            <button
              onClick={() => {
                fetchStats();
                fetchTasks(false);
              }}
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '12px' }}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <LoadingSpinner message="Loading your dashboard & task metrics..." />
        ) : (
          <>
            {/* Statistics Cards Grid */}
            <div className="stats-grid" aria-label="Task statistics overview">
              <StatsCard
                title="Total Tasks"
                value={stats.total}
                variant="total"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                }
              />
              <StatsCard
                title="To Do"
                value={stats.todo}
                variant="todo"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 14 14" />
                  </svg>
                }
              />
              <StatsCard
                title="In Progress"
                value={stats.inProgress}
                variant="inProgress"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                  </svg>
                }
              />
              <StatsCard
                title="Completed"
                value={stats.completed}
                variant="completed"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                }
              />
              <StatsCard
                title="High Priority"
                value={stats.high}
                variant="high"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                }
              />
              <StatsCard
                title="Overdue"
                value={stats.overdue}
                variant="overdue"
                icon={
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                    <line x1="12" y1="9" x2="12" y2="13" />
                    <line x1="12" y1="17" x2="12.01" y2="17" />
                  </svg>
                }
              />
            </div>

            {/* Task Controls & Query Filter Bar */}
            <FilterBar
              search={search}
              onSearchChange={handleSearchChange}
              status={status}
              onStatusChange={handleStatusChange}
              priority={priority}
              onPriorityChange={handlePriorityChange}
              sortKey={sortKey}
              onSortChange={handleSortChange}
              onClearFilters={handleClearFilters}
              isFiltered={isFiltered}
            />

            {/* Tasks Collection Section */}
            <div className="tasks-section" aria-live="polite">
              <div className="tasks-section-header">
                <div>
                  <h2 className="tasks-section-title">
                    {isFiltered ? 'Filtered Tasks' : 'All Tasks'}
                  </h2>
                  <p className="tasks-section-subtitle">
                    {pagination.total > 0
                      ? `Showing ${tasks.length} of ${pagination.total} matching task${pagination.total > 1 ? 's' : ''}`
                      : 'No tasks to display'}
                  </p>
                </div>
              </div>

              {tasksLoading ? (
                <div style={{ padding: '40px 0' }}>
                  <LoadingSpinner message="Searching and filtering tasks..." />
                </div>
              ) : tasks.length === 0 ? (
                isFiltered ? (
                  <EmptyState
                    title={search.trim() ? `No results for "${search.trim()}"` : 'No tasks match your filters'}
                    description="Try changing your search terms, adjusting the status or priority filters, or resetting filters."
                    actionText="Reset All Filters"
                    onAction={handleClearFilters}
                  />
                ) : (
                  <EmptyState
                    title="No tasks yet"
                    description="Create your first task to get started and organize your workflow."
                    actionText="Add Your First Task"
                    onAction={handleOpenCreateModal}
                  />
                )
              ) : (
                <>
                  <div className="tasks-grid">
                    {tasks.map((task) => (
                      <TaskCard
                        key={task._id}
                        task={task}
                        onEdit={handleOpenEditModal}
                        onDelete={handleOpenDeleteModal}
                      />
                    ))}
                  </div>

                  {/* Pagination Component */}
                  <Pagination
                    page={pagination.page}
                    pages={pagination.pages}
                    total={pagination.total}
                    limit={pagination.limit}
                    onPageChange={handlePageChange}
                    isFetching={tasksLoading}
                  />
                </>
              )}
            </div>
          </>
        )}
      </main>

      {/* Task Creation & Edit Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialData={editingTask}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(taskToDelete)}
        taskTitle={taskToDelete?.title || ''}
        onConfirm={handleConfirmDelete}
        onCancel={handleCloseDeleteModal}
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default Dashboard;
