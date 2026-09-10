import React from 'react';

export const Pagination = ({ page, pages, total, limit, onPageChange, isFetching }) => {
  if (total === 0) return null;

  const totalPages = pages || 1;
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="pagination-wrapper">
      <div className="pagination-info">
        Showing <span className="pagination-highlight">{startItem}</span> to{' '}
        <span className="pagination-highlight">{endItem}</span> of{' '}
        <span className="pagination-highlight">{total}</span> tasks
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="btn-pagination"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1 || isFetching}
          aria-label="Previous page"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span>Previous</span>
        </button>

        <div className="pagination-page-indicator">
          Page <span className="current-page">{page}</span> of {totalPages}
        </div>

        <button
          type="button"
          className="btn-pagination"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages || totalPages === 0 || isFetching}
          aria-label="Next page"
        >
          <span>Next</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Pagination;
