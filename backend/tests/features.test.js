import { jest } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';

describe('Task Features API Tests (Search, Filter, Sort, Pagination, Stats)', () => {
  const userId = new mongoose.Types.ObjectId().toString();
  const otherUserId = new mongoose.Types.ObjectId().toString();

  const user = { _id: userId, name: 'Charlie', email: 'charlie@example.com' };
  let token;

  const mockTasks = [
    {
      _id: 'task_1',
      title: 'Fix authentication bug',
      description: 'Resolve JWT expiry handling in auth middleware',
      status: 'todo',
      priority: 'high',
      dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday (Overdue!)
      user: userId,
      createdAt: '2026-09-01T10:00:00.000Z',
      updatedAt: '2026-09-01T10:00:00.000Z',
    },
    {
      _id: 'task_2',
      title: 'Design dashboard UI',
      description: 'Implement dark mode theme and glassmorphism cards',
      status: 'in-progress',
      priority: 'medium',
      dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // Future
      user: userId,
      createdAt: '2026-09-02T10:00:00.000Z',
      updatedAt: '2026-09-02T10:00:00.000Z',
    },
    {
      _id: 'task_3',
      title: 'Write Jest unit tests',
      description: 'Add tests for task filters and statistics endpoints',
      status: 'completed',
      priority: 'high',
      dueDate: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), // Past, but completed so not overdue
      user: userId,
      createdAt: '2026-09-03T10:00:00.000Z',
      updatedAt: '2026-09-03T10:00:00.000Z',
    },
    {
      _id: 'task_4',
      title: 'Setup deployment pipeline',
      description: 'Configure CI/CD workflow and environment variables',
      status: 'todo',
      priority: 'low',
      dueDate: null,
      user: userId,
      createdAt: '2026-09-04T10:00:00.000Z',
      updatedAt: '2026-09-04T10:00:00.000Z',
    },
    {
      _id: 'task_5',
      title: 'Prepare project documentation',
      description: 'Document API endpoints and architecture diagrams',
      status: 'completed',
      priority: 'medium',
      dueDate: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
      user: userId,
      createdAt: '2026-09-05T10:00:00.000Z',
      updatedAt: '2026-09-05T10:00:00.000Z',
    },
    {
      _id: 'task_other',
      title: 'Other user private task',
      description: 'Should never appear in Charlie task list',
      status: 'todo',
      priority: 'high',
      dueDate: null,
      user: otherUserId,
      createdAt: '2026-09-06T10:00:00.000Z',
      updatedAt: '2026-09-06T10:00:00.000Z',
    },
  ];

  beforeAll(() => {
    token = jwt.sign({ id: userId }, process.env.JWT_SECRET || 'test_secret_2026', { expiresIn: '1d' });
  });

  beforeEach(() => {
    // Mock User.findById
    User.findById = jest.fn((id) => {
      if (id === userId) return Promise.resolve(user);
      return Promise.resolve(null);
    });

    // Mock Task.find with filter, sort, pagination simulation
    Task.find = jest.fn((query) => {
      let filtered = mockTasks.filter((t) => t.user.toString() === query.user?.toString());

      if (query.$or) {
        filtered = filtered.filter((t) => {
          return query.$or.some((condition) => {
            if (condition.title) return condition.title.test(t.title);
            if (condition.description) return condition.description.test(t.description);
            return false;
          });
        });
      }

      if (query.status) {
        filtered = filtered.filter((t) => t.status === query.status);
      }

      if (query.priority) {
        filtered = filtered.filter((t) => t.priority === query.priority);
      }

      return {
        sort(sortObj) {
          const [key, order] = Object.entries(sortObj)[0] || ['createdAt', -1];
          const sorted = [...filtered].sort((a, b) => {
            const valA = a[key] || '';
            const valB = b[key] || '';
            if (valA < valB) return order === 1 ? -1 : 1;
            if (valA > valB) return order === 1 ? 1 : -1;
            return 0;
          });

          return {
            skip(skipCount) {
              return {
                limit(limitCount) {
                  return Promise.resolve(sorted.slice(skipCount, skipCount + limitCount));
                },
              };
            },
          };
        },
      };
    });

    // Mock Task.countDocuments
    Task.countDocuments = jest.fn((query) => {
      let filtered = mockTasks.filter((t) => t.user.toString() === query.user?.toString());

      if (query.$or) {
        filtered = filtered.filter((t) => {
          return query.$or.some((condition) => {
            if (condition.title) return condition.title.test(t.title);
            if (condition.description) return condition.description.test(t.description);
            return false;
          });
        });
      }

      if (query.status) {
        filtered = filtered.filter((t) => t.status === query.status);
      }

      if (query.priority) {
        filtered = filtered.filter((t) => t.priority === query.priority);
      }

      return Promise.resolve(filtered.length);
    });

    // Mock Task.aggregate for statistics
    Task.aggregate = jest.fn((pipeline) => {
      const userMatch = pipeline[0]?.$match?.user?.toString();
      const userTasks = mockTasks.filter((t) => t.user.toString() === userMatch);

      if (userTasks.length === 0) {
        return Promise.resolve([]);
      }

      const now = new Date();
      const total = userTasks.length;
      const todo = userTasks.filter((t) => t.status === 'todo').length;
      const inProgress = userTasks.filter((t) => t.status === 'in-progress').length;
      const completed = userTasks.filter((t) => t.status === 'completed').length;
      const low = userTasks.filter((t) => t.priority === 'low').length;
      const medium = userTasks.filter((t) => t.priority === 'medium').length;
      const high = userTasks.filter((t) => t.priority === 'high').length;
      const overdue = userTasks.filter((t) => {
        return t.dueDate && new Date(t.dueDate) < now && t.status !== 'completed';
      }).length;

      return Promise.resolve([
        {
          _id: null,
          total,
          todo,
          inProgress,
          completed,
          low,
          medium,
          high,
          overdue,
        },
      ]);
    });
  });

  it('1. should search tasks by keyword in title', async () => {
    const res = await request(app)
      .get('/api/tasks?search=authentication')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(1);
    expect(res.body.data.tasks[0].title).toBe('Fix authentication bug');
  });

  it('2. should search tasks by keyword in description', async () => {
    const res = await request(app)
      .get('/api/tasks?search=glassmorphism')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(1);
    expect(res.body.data.tasks[0].title).toBe('Design dashboard UI');
  });

  it('3. should filter tasks by status (todo, in-progress, completed)', async () => {
    const res = await request(app)
      .get('/api/tasks?status=completed')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(2);
    expect(res.body.data.tasks.every((t) => t.status === 'completed')).toBe(true);
  });

  it('4. should filter tasks by priority (high)', async () => {
    const res = await request(app)
      .get('/api/tasks?priority=high')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(2);
    expect(res.body.data.tasks.every((t) => t.priority === 'high')).toBe(true);
  });

  it('5. should combine search, status, and priority filters', async () => {
    const res = await request(app)
      .get('/api/tasks?search=tests&status=completed&priority=high')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(1);
    expect(res.body.data.tasks[0].title).toBe('Write Jest unit tests');
  });

  it('6. should sort tasks by title ascending', async () => {
    const res = await request(app)
      .get('/api/tasks?sortBy=title&order=asc')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(5);
    expect(res.body.data.tasks[0].title).toBe('Design dashboard UI');
  });

  it('7. should handle pagination correctly (page 1, limit 2)', async () => {
    const res = await request(app)
      .get('/api/tasks?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tasks.length).toBe(2);
    expect(res.body.data.pagination.page).toBe(1);
    expect(res.body.data.pagination.limit).toBe(2);
    expect(res.body.data.pagination.total).toBe(5);
    expect(res.body.data.pagination.pages).toBe(3);
  });

  it('8. should calculate task statistics correctly on /api/tasks/stats', async () => {
    const res = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual({
      total: 5,
      todo: 2,
      inProgress: 1,
      completed: 2,
      low: 1,
      medium: 2,
      high: 2,
      overdue: 1, // only task_1 is overdue (task_3 is completed)
    });
  });

  it('9. should return zero statistics when user has no tasks', async () => {
    Task.aggregate = jest.fn(() => Promise.resolve([]));

    const res = await request(app)
      .get('/api/tasks/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.total).toBe(0);
    expect(res.body.data.overdue).toBe(0);
  });

  it('10. should return 200 on /api/health check endpoint', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.message).toMatch(/running successfully/i);
  });
});
