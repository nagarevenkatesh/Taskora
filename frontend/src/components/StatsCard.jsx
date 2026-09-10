import React from 'react';

export const StatsCard = ({ title, value, icon, variant = 'default', subtitle }) => {
  return (
    <div className={`stats-card stats-card-${variant}`}>
      <div className="stats-card-header">
        <span className="stats-card-title">{title}</span>
        {icon && <div className="stats-card-icon">{icon}</div>}
      </div>
      <div className="stats-card-body">
        <span className="stats-card-value">{value !== undefined ? value : 0}</span>
        {subtitle && <span className="stats-card-subtitle">{subtitle}</span>}
      </div>
    </div>
  );
};

export default StatsCard;
