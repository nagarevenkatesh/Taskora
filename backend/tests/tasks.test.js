import { jest } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';

describe('Task CRUD & Authorization API Tests', () => {
  const userAId = new mongoose.Types.ObjectId().toString();
  const userBId = new mongoose.Types.ObjectId().toString();

  const userA = { _id: userAId, name: 'Alice', email: 'alice@example.com' };
  const userB = { _id: userBId, name: 'Bob', email: 'bob@example.com' };

  let tokenA;
  let tokenB;

  const inMemoryTasks = new Map();

  beforeAll(() => {
    tokenA = jwt.sign({ id: userAId }, process.env.JWT_SECRET || 'test_secret_2026', { expiresIn: '1d' });
    tokenB = jwt.sign({ id: userBId }, process.env.JWT_SECRET || 'test_secret_2026', { expiresIn: '1d' });
  });

  beforeEach(() => {
    inMemoryTasks.clear();

    // Mock User.findById
    User.findById = jest.fn((id) => {
      if (id === userAId) return Promise.resolve(userA);
      if (id === userBId) return Promise.resolve(userB);
      return Promise.resolve(null);
    });

    // Mock Task.create
    Task.create = jest.fn(async (doc) => {
      const _id = new mongoose.Types.ObjectId().toString();
      const task = {
        _id,
        ...doc,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryTasks.set(_id, task);
      return task;
    });

    // Mock Task.find
    Task.find = jest.fn((query) => {
      const list = Array.from(inMemoryTasks.values()).filter((t) => t.user?.toString() === query.user?.toString());
      return {
        sort() {
          return {
            skip() {
              return {
                limit() {
                  return Promise.resolve(list);
                },
              };
            },
          };
        },
      };
    });

    // Mock Task.countDocuments
    Task.countDocuments = jest.fn((query) => {
      const list = Array.from(inMemoryTasks.values()).filter((t) => t.user?.toString() === query.user?.toString());
      return Promise.resolve(list.length);
    });

    // Mock Task.findOne
    Task.findOne = jest.fn(async (query) => {
      const task = inMemoryTasks.get(query._id);
      if (task && task.user?.toString() === query.user?.toString()) {
        return {
          ...task,
          save: async function () {
            inMemoryTasks.set(this._id, this);
            return this;
          },
        };
      }
      return null;
    });

    // Mock Task.findOneAndDelete
    Task.findOneAndDelete = jest.fn(async (query) => {
      const task = inMemoryTasks.get(query._id);
      if (task && task.user?.toString() === query.user?.toString()) {
        inMemoryTasks.delete(query._id);
        return task;
      }
      return null;
    });
  });

  it('1. should create a task when authenticated', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Master Node.js and React',
        description: 'Complete placement preparation modules',
        status: 'todo',
        priority: 'high',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Master Node.js and React');
    expect(res.body.data.user).toBe(userAId);
  });

  it('2. should reject task creation without token (401)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Unauthorized Task',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('3. should reject task creation with invalid data (400)', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'ab', // < 3 chars
        priority: 'super-urgent', // invalid enum
      });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
  });

  it('4. should get only the authenticated user tasks (data isolation)', async () => {
    // Seed task for User A
    const taskA = await Task.create({
      title: 'Task A',
      status: 'todo',
      priority: 'medium',
      user: userAId,
    });

    // Seed task for User B
    const taskB = await Task.create({
      title: 'Task B',
      status: 'todo',
      priority: 'high',
      user: userBId,
    });

    // User A fetches tasks
    const resA = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`);

    expect(resA.status).toBe(200);
    expect(resA.body.data.tasks.length).toBe(1);
    expect(resA.body.data.tasks[0]._id).toBe(taskA._id);
  });

  it('5. should fetch a single task by ID for the owner', async () => {
    const task = await Task.create({
      title: 'Specific Task',
      status: 'in-progress',
      priority: 'medium',
      user: userAId,
    });

    const res = await request(app)
      .get(`/api/tasks/${task._id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Specific Task');
  });

  it('6. should prevent User B from accessing User A task (404)', async () => {
    const taskA = await Task.create({
      title: 'User A Secret Task',
      status: 'todo',
      priority: 'high',
      user: userAId,
    });

    const res = await request(app)
      .get(`/api/tasks/${taskA._id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('7. should update task for owner', async () => {
    const task = await Task.create({
      title: 'Initial Title',
      status: 'todo',
      priority: 'low',
      user: userAId,
    });

    const res = await request(app)
      .put(`/api/tasks/${task._id}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Updated Title',
        status: 'completed',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Updated Title');
    expect(res.body.data.status).toBe('completed');
  });

  it('8. should prevent User B from updating User A task (404)', async () => {
    const taskA = await Task.create({
      title: 'User A Task',
      status: 'todo',
      priority: 'low',
      user: userAId,
    });

    const res = await request(app)
      .put(`/api/tasks/${taskA._id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({
        title: 'Hacked Title',
      });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('9. should delete task for owner', async () => {
    const task = await Task.create({
      title: 'Task to Delete',
      status: 'todo',
      priority: 'low',
      user: userAId,
    });

    const res = await request(app)
      .delete(`/api/tasks/${task._id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toMatch(/deleted successfully/i);
  });

  it('10. should prevent User B from deleting User A task (404)', async () => {
    const taskA = await Task.create({
      title: 'User A Protected Task',
      status: 'todo',
      priority: 'low',
      user: userAId,
    });

    const res = await request(app)
      .delete(`/api/tasks/${taskA._id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
  });
});
