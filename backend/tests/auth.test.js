import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../src/app.js';
import User from '../src/models/User.js';
import bcrypt from 'bcryptjs';

describe('Authentication API Tests', () => {
  const inMemoryUsers = new Map();

  beforeEach(() => {
    inMemoryUsers.clear();

    // Mock User.findOne
    User.findOne = jest.fn((query) => {
      const email = query.email?.toLowerCase();
      const user = Array.from(inMemoryUsers.values()).find((u) => u.email === email);

      return {
        select(fields) {
          if (!user) return Promise.resolve(null);
          return Promise.resolve(user);
        },
        then(resolve) {
          if (!user) return Promise.resolve(null).then(resolve);
          const userCopy = { ...user };
          delete userCopy.password;
          return Promise.resolve(userCopy).then(resolve);
        },
      };
    });

    // Mock User.create
    User.create = jest.fn(async (userData) => {
      const id = 'user_' + Date.now();
      const user = {
        _id: id,
        name: userData.name,
        email: userData.email.toLowerCase(),
        password: userData.password,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      inMemoryUsers.set(id, user);
      return user;
    });

    // Mock User.findById
    User.findById = jest.fn((id) => {
      const user = inMemoryUsers.get(id);
      if (!user) return Promise.resolve(null);
      const userCopy = { ...user };
      delete userCopy.password;
      return Promise.resolve(userCopy);
    });
  });

  it('1. should register a new user successfully and return JWT', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('success');
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.name).toBe('John Doe');
    expect(res.body.data.user.email).toBe('john@example.com');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('2. should reject registration if email is duplicate', async () => {
    // Seed user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    inMemoryUsers.set('seeded_1', {
      _id: 'seeded_1',
      name: 'Existing User',
      email: 'john@example.com',
      password: hashedPassword,
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Duplicate John',
        email: 'john@example.com',
        password: 'password123',
      });

    expect(res.status).toBe(409);
    expect(res.body.status).toBe('error');
    expect(res.body.message).toMatch(/already registered/i);
  });

  it('3. should reject registration with invalid input (Zod validation)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'A', // too short (< 2 chars)
        email: 'invalid-email',
        password: '123', // too short (< 6 chars)
      });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('4. should login with correct credentials and return token', async () => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    inMemoryUsers.set('user_100', {
      _id: 'user_100',
      name: 'Valid User',
      email: 'valid@example.com',
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'valid@example.com',
        password: 'password123',
      });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('success');
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('valid@example.com');
  });

  it('5. should reject login with incorrect password', async () => {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    inMemoryUsers.set('user_100', {
      _id: 'user_100',
      name: 'Valid User',
      email: 'valid@example.com',
      password: hashedPassword,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'valid@example.com',
        password: 'wrongpassword',
      });

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
    expect(res.body.message).toMatch(/invalid email or password/i);
  });

  it('6. should reject login for non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nobody@example.com',
        password: 'password123',
      });

    expect(res.status).toBe(401);
    expect(res.body.status).toBe('error');
  });

  it('7. should fetch authenticated profile on GET /api/auth/me', async () => {
    inMemoryUsers.set('user_100', {
      _id: 'user_100',
      name: 'Valid User',
      email: 'valid@example.com',
    });

    // Login to get token
    const token = (
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Me User', email: 'me@example.com', password: 'password123' })
    ).body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.success).toBe(true);
    expect(meRes.body.data.email).toBe('me@example.com');
  });

  it('8. should reject GET /api/auth/me without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
