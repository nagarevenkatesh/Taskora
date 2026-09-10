import React, { useState, useEffect } from 'react';

export const FilterBar = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  sortKey,
  onSortChange,
  onClearFilters,
  isFiltered,
}) => {
  // Local search state for immediate UI feedback while debouncing API call
  const [localSearch, setLocalSearch] = useState(search);

  // Sync local search when parent search is reset/cleared
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  // Debounce search input by 400ms
  useEffect(() => {
    const handler = setTimeout(() => {
      if (localSearch !== search) {
        onSearchChange(localSearch);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [localSearch, search, onSearchChange]);

  const handleClearSearch = () => {
    setLocalSearch('');
    onSearchChange('');
  };

  return (
    <div className="filter-bar">
      {/* Search Input with Debounce */}
      <div className="filter-search-wrapper">
        <svg
          className="search-icon"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>

        <input
          type="text"
          className="filter-search-input"
          placeholder="Search by task title or description..."
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />

        {localSearch && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={handleClearSearch}
            title="Clear search"
            aria-label="Clear search text"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Filter & Sort Controls Group */}
      <div className="filter-controls-group">
        {/* Status Dropdown */}
        <div className="filter-select-wrapper">
          <label className="filter-select-label" htmlFor="filter-status">
            Status:
          </label>
          <select
            id="filter-status"
            className="filter-select"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Priority Dropdown */}
        <div className="filter-select-wrapper">
          <label className="filter-select-label" htmlFor="filter-priority">
            Priority:
          </label>
          <select
            id="filter-priority"
            className="filter-select"
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {/* Sort By Dropdown */}
        <div className="filter-select-wrapper">
          <label className="filter-select-label" htmlFor="filter-sort">
            Sort by:
          </label>
          <select
            id="filter-sort"
            className="filter-select"
            value={sortKey}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title_asc">Title (A-Z)</option>
            <option value="title_desc">Title (Z-A)</option>
            <option value="due_asc">Due Date (Earliest)</option>
            <option value="due_desc">Due Date (Latest)</option>
            <option value="priority_desc">Priority (High to Low)</option>
            <option value="status_asc">Status</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={onClearFilters}
            className="btn-clear-filters"
            title="Reset all filters and search"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
