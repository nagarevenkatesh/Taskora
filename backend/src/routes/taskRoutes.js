import { Router } from 'express';
import {
  createTask,
  getTasks,
  getTaskStats,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import validate from '../middleware/validateMiddleware.js';
import { createTaskSchema, updateTaskSchema } from '../validators/taskValidator.js';

const router = Router();

// Protect all task endpoints
router.use(protect);

// Task Stats (must be before /:id)
router.get('/stats', getTaskStats);

// Tasks collection routes
router.route('/')
  .post(validate(createTaskSchema), createTask)
  .get(getTasks);

// Single task entity routes
router.route('/:id')
  .get(getTaskById)
  .put(validate(updateTaskSchema), updateTask)
  .delete(deleteTask);

export default router;
