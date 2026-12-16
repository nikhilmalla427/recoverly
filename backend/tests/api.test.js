const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_ci';

const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Item = require('../models/Item');
const Message = require('../models/Message');

let mongoServer;
let userToken;
let secondUserToken;
let adminToken;
let lostItemId;
let foundItemId;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDB(mongoServer.getUri());
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test.beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Item.deleteMany({}),
    Message.deleteMany({}),
  ]);

  const userRes = await request(app).post('/api/auth/register').send({
    name: 'Alice Tester',
    email: 'alice@test.com',
    password: 'Password123!',
    phone: '555-1111',
  });
  userToken = userRes.body.token;

  const secondRes = await request(app).post('/api/auth/register').send({
    name: 'Bob Finder',
    email: 'bob@test.com',
    password: 'Password123!',
  });
  secondUserToken = secondRes.body.token;

  const adminUser = await User.create({
    name: 'Admin Tester',
    email: 'admin@test.com',
    password: 'Password123!',
    role: 'admin',
  });
  const adminLogin = await request(app).post('/api/auth/login').send({
    email: adminUser.email,
    password: 'Password123!',
  });
  adminToken = adminLogin.body.token;
});

test('Health check responds with 200 OK', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('Auth validation rejects invalid registration & protects /me', async () => {
  const badRes = await request(app).post('/api/auth/register').send({
    name: 'A',
    email: 'not-an-email',
    password: '123',
  });
  assert.equal(badRes.status, 400);

  const unauthRes = await request(app).get('/api/auth/me');
  assert.equal(unauthRes.status, 401);

  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${userToken}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.user.email, 'alice@test.com');
});

test('Full item lifecycle: create, filter, match, bookmark, message, resolve, delete', async () => {
  // 1. Create a lost item
  const lostRes = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${userToken}`)
    .send({
      title: 'Black Sony WH-1000XM5 Headphones',
      description: 'Left in Science Building Room 204 after evening lecture.',
      category: 'Electronics',
      type: 'lost',
      location: 'Science Building Room 204',
      date: new Date().toISOString(),
      contactPreference: 'email',
      contactInfo: 'alice@test.com',
      tags: 'sony,headphones,black',
    });
  assert.equal(lostRes.status, 201);
  lostItemId = lostRes.body.item._id;

  // 2. Create a matching found item as second user (anonymous)
  const foundRes = await request(app)
    .post('/api/items')
    .set('Authorization', `Bearer ${secondUserToken}`)
    .send({
      title: 'Found Black Sony Over-Ear Headphones',
      description: 'Found on desk in Science Building Room 204.',
      category: 'Electronics',
      type: 'found',
      location: 'Science Building',
      date: new Date().toISOString(),
      contactPreference: 'in-app',
      isAnonymous: true,
      tags: 'sony,headphones',
    });
  assert.equal(foundRes.status, 201);
  foundItemId = foundRes.body.item._id;

  // 3. Search & Filter
  const searchRes = await request(app).get('/api/items?type=lost&q=Sony');
  assert.equal(searchRes.status, 200);
  assert.equal(searchRes.body.items.length, 1);

  // 4. Matching engine returns found item for lost item
  const matchRes = await request(app).get(`/api/items/${lostItemId}/matches`);
  assert.equal(matchRes.status, 200);
  assert.ok(matchRes.body.matches.length >= 1);
  assert.equal(matchRes.body.matches[0].item._id, foundItemId);
  // Anonymous poster identity should be masked for non-owners
  assert.equal(matchRes.body.matches[0].item.userId.name, 'Anonymous Poster');

  // 5. Bookmark toggle
  const bmRes = await request(app)
    .post(`/api/auth/bookmarks/${foundItemId}`)
    .set('Authorization', `Bearer ${userToken}`);
  assert.equal(bmRes.status, 200);
  assert.equal(bmRes.body.bookmarked, true);

  // 6. Send in-app message
  const msgRes = await request(app)
    .post('/api/messages')
    .set('Authorization', `Bearer ${userToken}`)
    .send({
      itemId: foundItemId,
      content: 'Hi! Those Sony headphones belong to me. They have a small scratch on the left earcup.',
      contactReply: 'alice@test.com',
    });
  assert.equal(msgRes.status, 201);

  const inboxRes = await request(app)
    .get('/api/messages')
    .set('Authorization', `Bearer ${secondUserToken}`);
  assert.equal(inboxRes.status, 200);
  assert.equal(inboxRes.body.inbox.length, 1);

  // 7. Update status to resolved (non-owner rejected, owner succeeds)
  const forbiddenUpdate = await request(app)
    .put(`/api/items/${lostItemId}`)
    .set('Authorization', `Bearer ${secondUserToken}`)
    .send({ status: 'resolved' });
  assert.equal(forbiddenUpdate.status, 403);

  const resolvedUpdate = await request(app)
    .put(`/api/items/${lostItemId}`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ status: 'resolved' });
  assert.equal(resolvedUpdate.status, 200);
  assert.equal(resolvedUpdate.body.item.status, 'resolved');

  // 8. Admin overview access
  const nonAdminRes = await request(app)
    .get('/api/admin/overview')
    .set('Authorization', `Bearer ${userToken}`);
  assert.equal(nonAdminRes.status, 403);

  const adminRes = await request(app)
    .get('/api/admin/overview')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminRes.status, 200);
  assert.equal(adminRes.body.stats.resolvedItems, 1);

  // 9. Delete item
  const delRes = await request(app)
    .delete(`/api/items/${lostItemId}`)
    .set('Authorization', `Bearer ${userToken}`);
  assert.equal(delRes.status, 200);
});
