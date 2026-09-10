import React from 'react';
import { Link } from 'react-router-dom';

export const NotFound = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-code">404</div>
      <h1 className="not-found-title">Page Not Found</h1>
      <p className="not-found-text">
        The page you are looking for might have been removed, renamed, or is temporarily unavailable.
      </p>
      <Link to="/dashboard" className="btn-primary" style={{ maxWidth: '200px' }}>
        Back to Safety
      </Link>
    </div>
  );
};

export default NotFound;
