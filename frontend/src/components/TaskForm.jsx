import React, { useState, useEffect } from 'react';

export const TaskForm = ({ initialData, onSubmit, onCancel, isSubmitting }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      // Format ISO date string into YYYY-MM-DD for HTML5 date input
      let formattedDate = '';
      if (initialData.dueDate) {
        try {
          const d = new Date(initialData.dueDate);
          if (!isNaN(d.getTime())) {
            formattedDate = d.toISOString().split('T')[0];
          }
        } catch {
          formattedDate = '';
        }
      }

      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        status: initialData.status || 'todo',
        priority: initialData.priority || 'medium',
        dueDate: formattedDate,
      });
    } else {
      setFormData({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        dueDate: '',
      });
    }
    setErrors({});
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validate = () => {
    const validationErrors = {};

    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      validationErrors.title = 'Title is required';
    } else if (trimmedTitle.length < 3 || trimmedTitle.length > 150) {
      validationErrors.title = 'Title must be between 3 and 150 characters';
    }

    if (formData.description && formData.description.length > 1000) {
      validationErrors.description = 'Description cannot exceed 1000 characters';
    }

    const allowedStatuses = ['todo', 'in-progress', 'completed'];
    if (!allowedStatuses.includes(formData.status)) {
      validationErrors.status = 'Invalid status selected';
    }

    const allowedPriorities = ['low', 'medium', 'high'];
    if (!allowedPriorities.includes(formData.priority)) {
      validationErrors.priority = 'Invalid priority selected';
    }

    if (formData.dueDate) {
      const parsedDate = new Date(formData.dueDate);
      if (isNaN(parsedDate.getTime())) {
        validationErrors.dueDate = 'Please select a valid date';
      }
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      status: formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="task-form" noValidate>
      {/* Title Field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-title">
          Title <span className="required-star">*</span>
        </label>
        <input
          id="task-title"
          name="title"
          type="text"
          className={`form-input ${errors.title ? 'error' : ''}`}
          placeholder="e.g. Prepare system design presentation"
          value={formData.title}
          onChange={handleChange}
          disabled={isSubmitting}
          maxLength={150}
          required
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      {/* Description Field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-description">
          Description
        </label>
        <textarea
          id="task-description"
          name="description"
          rows="4"
          className={`form-textarea ${errors.description ? 'error' : ''}`}
          placeholder="Provide additional details or subtasks..."
          value={formData.description}
          onChange={handleChange}
          disabled={isSubmitting}
          maxLength={1000}
        />
        <div className="char-counter">
          {formData.description.length}/1000 characters
        </div>
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      {/* Status & Priority Two-Column Grid */}
      <div className="form-row-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="task-status">
            Status
          </label>
          <select
            id="task-status"
            name="status"
            className="form-select"
            value={formData.status}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
          {errors.status && <span className="field-error">{errors.status}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="task-priority">
            Priority
          </label>
          <select
            id="task-priority"
            name="priority"
            className="form-select"
            value={formData.priority}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          {errors.priority && <span className="field-error">{errors.priority}</span>}
        </div>
      </div>

      {/* Due Date Field */}
      <div className="form-group">
        <label className="form-label" htmlFor="task-dueDate">
          Due Date (Optional)
        </label>
        <input
          id="task-dueDate"
          name="dueDate"
          type="date"
          className={`form-input ${errors.dueDate ? 'error' : ''}`}
          value={formData.dueDate}
          onChange={handleChange}
          disabled={isSubmitting}
        />
        {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
      </div>

      {/* Form Action Buttons */}
      <div className="modal-actions">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="btn-spinner"></span>
              <span>{initialData ? 'Saving...' : 'Creating...'}</span>
            </>
          ) : (
            <span>{initialData ? 'Save Changes' : 'Create Task'}</span>
          )}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
