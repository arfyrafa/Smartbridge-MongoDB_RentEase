require('dotenv').config();
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const connectDB = require('../config/connect');
const app = require('../index');

let server;
let baseUrl;
let renterToken;
let pendingOwnerToken;
let adminToken;

describe('RentEase API Integration Tests', () => {
  before(async () => {
    await connectDB();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
  });

  it('GET /api/health returns 200', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
  });

  it('GET /api/properties returns public list without ownerContact', async () => {
    const res = await fetch(`${baseUrl}/properties?limit=12&page=1`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data.properties));
    if (body.data.properties.length > 0) {
      assert.equal(body.data.properties[0].ownerContact, undefined);
    }
  });

  it('GET /api/user/me without token returns 401', async () => {
    const res = await fetch(`${baseUrl}/user/me`);
    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.success, false);
  });

  it('POST /api/user/login for Renter returns token and hides password', async () => {
    const res = await fetch(`${baseUrl}/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'renter@rentease.com',
        password: 'Renter@12345',
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(body.data.token);
    assert.equal(body.data.user.type, 'renter');
    assert.equal(body.data.user.password, undefined);
    renterToken = body.data.token;
  });

  it('Renter accessing Admin endpoint returns 403', async () => {
    const res = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${renterToken}` },
    });
    const body = await res.json();
    assert.equal(res.status, 403);
    assert.equal(body.success, false);
  });

  it('Ungranted Owner attempting to add property returns 403', async () => {
    const loginRes = await fetch(`${baseUrl}/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'pendingowner@rentease.com',
        password: 'Owner@12345',
      }),
    });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    pendingOwnerToken = loginBody.data.token;

    const addRes = await fetch(`${baseUrl}/owner/properties`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${pendingOwnerToken}` },
    });
    const addBody = await addRes.json();
    assert.equal(addRes.status, 403);
    assert.equal(addBody.success, false);
  });

  it('Admin login and GET /api/admin/stats returns 200', async () => {
    const loginRes = await fetch(`${baseUrl}/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL || 'admin@rentease.com',
        password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      }),
    });
    const loginBody = await loginRes.json();
    assert.equal(loginRes.status, 200);
    adminToken = loginBody.data.token;

    const statsRes = await fetch(`${baseUrl}/admin/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const statsBody = await statsRes.json();
    assert.equal(statsRes.status, 200);
    assert.equal(statsBody.success, true);
    assert.ok(typeof statsBody.data.users.total === 'number');
    assert.ok(typeof statsBody.data.properties.total === 'number');
  });
});
