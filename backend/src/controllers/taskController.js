import mongoose from 'mongoose';
import Task from '../models/Task.js';

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    console.error('[Taskora] Create task error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create task',
    });
  }
};

// @desc    Get all tasks for authenticated user with search, filter, sort & pagination
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res) => {
  try {
    const { search, status, priority, sortBy, order, page, limit } = req.query;

    // Base query restricted to authenticated user
    const query = { user: req.user._id };

    // 1. Search in title and description
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedSearch, 'i');
      query.$or = [{ title: searchRegex }, { description: searchRegex }];
    }

    // 2. Status filter
    const allowedStatuses = ['todo', 'in-progress', 'completed'];
    if (status && allowedStatuses.includes(status)) {
      query.status = status;
    }

    // 3. Priority filter
    const allowedPriorities = ['low', 'medium', 'high'];
    if (priority && allowedPriorities.includes(priority)) {
      query.priority = priority;
    }

    // 4. Sorting with whitelist validation
    const allowedSortFields = ['title', 'priority', 'status', 'dueDate', 'createdAt', 'updatedAt'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order && order.toLowerCase() === 'asc' ? 1 : -1;
    const sortObj = { [sortField]: sortOrder };

    // 5. Pagination with sanitization and bounds
    const parsedPage = parseInt(page, 10);
    const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

    const parsedLimit = parseInt(limit, 10);
    let currentLimit = Number.isInteger(parsedLimit) && parsedLimit > 0 ? parsedLimit : 10;
    if (currentLimit > 50) {
      currentLimit = 50;
    }

    const skip = (currentPage - 1) * currentLimit;

    // Execute queries
    const total = await Task.countDocuments(query);
    const tasks = await Task.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(currentLimit);

    const totalPages = Math.ceil(total / currentLimit) || 0;

    return res.status(200).json({
      success: true,
      data: {
        tasks,
        pagination: {
          page: currentPage,
          limit: currentLimit,
          total,
          pages: totalPages,
        },
      },
    });
  } catch (error) {
    console.error('[Taskora] Get tasks error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks',
    });
  }
};

// @desc    Get task statistics for the authenticated user
// @route   GET /api/tasks/stats
// @access  Private
export const getTaskStats = async (req, res) => {
  try {
    const now = new Date();
    const userId = req.user._id;

    const stats = await Task.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          todo: {
            $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] },
          },
          inProgress: {
            $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] },
          },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
          low: {
            $sum: { $cond: [{ $eq: ['$priority', 'low'] }, 1, 0] },
          },
          medium: {
            $sum: { $cond: [{ $eq: ['$priority', 'medium'] }, 1, 0] },
          },
          high: {
            $sum: { $cond: [{ $eq: ['$priority', 'high'] }, 1, 0] },
          },
          overdue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $ne: ['$dueDate', null] },
                    { $lt: ['$dueDate', now] },
                    { $ne: ['$status', 'completed'] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const result = stats[0] || {
      total: 0,
      todo: 0,
      inProgress: 0,
      completed: 0,
      low: 0,
      medium: 0,
      high: 0,
      overdue: 0,
    };

    return res.status(200).json({
      success: true,
      data: {
        total: result.total || 0,
        todo: result.todo || 0,
        inProgress: result.inProgress || 0,
        completed: result.completed || 0,
        low: result.low || 0,
        medium: result.medium || 0,
        high: result.high || 0,
        overdue: result.overdue || 0,
      },
    });
  } catch (error) {
    console.error('[Taskora] Get task stats error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve task statistics',
    });
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const task = await Task.findOne({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    console.error('[Taskora] Get task by id error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve task',
    });
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const task = await Task.findOne({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;

    const updatedTask = await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask,
    });
  } catch (error) {
    console.error('[Taskora] Update task error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to update task',
    });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: {
        id: task._id,
      },
    });
  } catch (error) {
    console.error('[Taskora] Delete task error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete task',
    });
  }
};
