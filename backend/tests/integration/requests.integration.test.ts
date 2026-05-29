import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { authHeader, login } from '../helpers/auth';
import { prepareTestApp } from '../helpers/app';
import type { TestUsers } from '../helpers/db';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/;

describe('POST /api/requests', () => {
  let app: Express;
  let users: TestUsers;
  let employeeToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    employeeToken = await login(app, users.employeeA.email);
  });

  it('creates a pending request with id, createdAt, and approval route', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'ノートPC', amount: 85000, category: 'pc' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeTruthy();
    expect(res.body.title).toBe('ノートPC');
    expect(res.body.amount).toBe(85000);
    expect(res.body.status).toBe('pending');
    expect(res.body.category).toBe('pc');
    expect(res.body.createdAt).toMatch(ISO_DATE_RE);
    expect(res.body.approvalRoute).toContain('1-stage');
  });

  it('returns unique ids for separate creates', async () => {
    const first = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'A', amount: 1000 });
    const second = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'B', amount: 2000 });

    expect(first.body.id).not.toBe(second.body.id);
  });

  it('returns 400 for empty title', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: '', amount: 1000 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('件名を入力してください');
  });

  it('returns 400 for zero amount', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: '備品', amount: 0 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('1円以上を入力してください');
  });

  it('returns 400 for amount over limit', async () => {
    const res = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: '備品', amount: 10_000_000 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('上限を超えています');
  });

  it('returns 401 without auth header', async () => {
    const res = await request(app)
      .post('/api/requests')
      .send({ title: '備品', amount: 1000 });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/requests — employee', () => {
  let app: Express;
  let users: TestUsers;
  let tokenA: string;
  let tokenB: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    tokenA = await login(app, users.employeeA.email);
    tokenB = await login(app, users.employeeB.email);
  });

  it('returns only the authenticated employee requests', async () => {
    await request(app)
      .post('/api/requests')
      .set(authHeader(tokenA))
      .send({ title: 'A item', amount: 1000 });
    await request(app)
      .post('/api/requests')
      .set(authHeader(tokenB))
      .send({ title: 'B item', amount: 2000 });

    const resA = await request(app).get('/api/requests').set(authHeader(tokenA));
    const resB = await request(app).get('/api/requests').set(authHeader(tokenB));

    expect(resA.status).toBe(200);
    expect(resA.body).toHaveLength(1);
    expect(resA.body[0].title).toBe('A item');
    expect(resA.body[0]).toMatchObject({
      id: expect.any(String),
      title: 'A item',
      amount: 1000,
      category: expect.any(String),
      status: 'pending',
    });

    expect(resB.body).toHaveLength(1);
    expect(resB.body[0].title).toBe('B item');
  });

  it('returns empty array when employee has no requests', async () => {
    const res = await request(app).get('/api/requests').set(authHeader(tokenA));
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 403 for requesterId query as employee', async () => {
    const res = await request(app)
      .get(`/api/requests?requesterId=${users.employeeB.id}`)
      .set(authHeader(tokenA));

    expect(res.status).toBe(403);
  });
});

describe('GET /api/requests — admin', () => {
  let app: Express;
  let users: TestUsers;
  let employeeToken: string;
  let adminToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    employeeToken = await login(app, users.employeeA.email);
    adminToken = await login(app, users.admin.email);

    await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'Pending item', amount: 3000 });

    const approved = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'To approve', amount: 4000 });

    await request(app)
      .patch(`/api/requests/${approved.body.id}/approve`)
      .set(authHeader(adminToken));
  });

  it('returns all requests from all users', async () => {
    const tokenB = await login(app, users.employeeB.email);
    await request(app)
      .post('/api/requests')
      .set(authHeader(tokenB))
      .send({ title: 'B only', amount: 5000 });

    const res = await request(app).get('/api/requests').set(authHeader(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(3);
    const titles = res.body.map((r: { title: string }) => r.title);
    expect(titles).toContain('Pending item');
    expect(titles).toContain('B only');
  });

  it('filters by status=pending', async () => {
    const res = await request(app)
      .get('/api/requests?status=pending')
      .set(authHeader(adminToken));

    expect(res.status).toBe(200);
    expect(res.body.every((r: { status: string }) => r.status === 'pending')).toBe(true);
    expect(res.body.some((r: { title: string }) => r.title === 'Pending item')).toBe(true);
  });

  it('filters by status=approved', async () => {
    const res = await request(app)
      .get('/api/requests?status=approved')
      .set(authHeader(adminToken));

    expect(res.status).toBe(200);
    expect(res.body.every((r: { status: string }) => r.status === 'approved')).toBe(true);
    expect(res.body.some((r: { title: string }) => r.title === 'To approve')).toBe(true);
  });

  it('filters by requesterId for admin', async () => {
    const res = await request(app)
      .get(`/api/requests?requesterId=${users.employeeA.id}`)
      .set(authHeader(adminToken));

    expect(res.status).toBe(200);
    expect(res.body.every((r: { requesterId: string }) => r.requesterId === users.employeeA.id)).toBe(
      true
    );
  });
});

describe('PATCH /api/requests/:id/approve', () => {
  let app: Express;
  let users: TestUsers;
  let employeeToken: string;
  let adminToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    employeeToken = await login(app, users.employeeA.email);
    adminToken = await login(app, users.admin.email);
  });

  async function createPending() {
    const res = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'Approve me', amount: 12000 });
    return res.body.id as string;
  }

  it('approves a pending request', async () => {
    const id = await createPending();
    const res = await request(app)
      .patch(`/api/requests/${id}/approve`)
      .set(authHeader(adminToken));

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('approved');
    expect(res.body.updatedAt).toMatch(ISO_DATE_RE);
    expect(new Date(res.body.updatedAt).getTime()).toBeGreaterThanOrEqual(
      new Date(res.body.createdAt).getTime()
    );
  });

  it('returns 409 when approving twice', async () => {
    const id = await createPending();
    await request(app).patch(`/api/requests/${id}/approve`).set(authHeader(adminToken));
    const res = await request(app)
      .patch(`/api/requests/${id}/approve`)
      .set(authHeader(adminToken));

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('InvalidStateError');
  });

  it('returns 404 for missing id', async () => {
    const res = await request(app)
      .patch('/api/requests/00000000-0000-4000-8000-000000000099/approve')
      .set(authHeader(adminToken));

    expect(res.status).toBe(404);
  });

  it('returns 403 for employee', async () => {
    const id = await createPending();
    const res = await request(app)
      .patch(`/api/requests/${id}/approve`)
      .set(authHeader(employeeToken));

    expect(res.status).toBe(403);
  });
});

describe('PATCH /api/requests/:id/reject', () => {
  let app: Express;
  let users: TestUsers;
  let employeeToken: string;
  let adminToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    employeeToken = await login(app, users.employeeA.email);
    adminToken = await login(app, users.admin.email);
  });

  async function createPending(title = 'Reject me') {
    const res = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title, amount: 8000 });
    return res.body.id as string;
  }

  it('rejects a pending request', async () => {
    const id = await createPending();
    const res = await request(app)
      .patch(`/api/requests/${id}/reject`)
      .set(authHeader(adminToken));

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('rejected');
  });

  it('returns 409 when rejecting again', async () => {
    const id = await createPending();
    await request(app).patch(`/api/requests/${id}/reject`).set(authHeader(adminToken));
    const res = await request(app)
      .patch(`/api/requests/${id}/reject`)
      .set(authHeader(adminToken));

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('InvalidStateError');
  });

  it('returns 409 when rejecting an approved request', async () => {
    const id = await createPending();
    await request(app).patch(`/api/requests/${id}/approve`).set(authHeader(adminToken));
    const res = await request(app)
      .patch(`/api/requests/${id}/reject`)
      .set(authHeader(adminToken));

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('InvalidStateError');
  });

  it('returns 403 for employee', async () => {
    const id = await createPending();
    const res = await request(app)
      .patch(`/api/requests/${id}/reject`)
      .set(authHeader(employeeToken));

    expect(res.status).toBe(403);
  });

  it('returns 404 for missing id', async () => {
    const res = await request(app)
      .patch('/api/requests/00000000-0000-4000-8000-000000000099/reject')
      .set(authHeader(adminToken));

    expect(res.status).toBe(404);
  });
});

describe('Full flows', () => {
  let app: Express;
  let users: TestUsers;
  let employeeToken: string;
  let adminToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    employeeToken = await login(app, users.employeeA.email);
    adminToken = await login(app, users.admin.email);
  });

  it('create → admin approve → employee sees approved', async () => {
    const created = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'Flow approve', amount: 15000 });

    const id = created.body.id;
    const adminList = await request(app).get('/api/requests').set(authHeader(adminToken));
    const found = adminList.body.find((r: { id: string }) => r.id === id);
    expect(found?.status).toBe('pending');

    const approved = await request(app)
      .patch(`/api/requests/${id}/approve`)
      .set(authHeader(adminToken));

    expect(new Date(approved.body.updatedAt).getTime()).toBeGreaterThan(
      new Date(approved.body.createdAt).getTime()
    );

    const employeeList = await request(app)
      .get('/api/requests')
      .set(authHeader(employeeToken));
    const mine = employeeList.body.find((r: { id: string }) => r.id === id);
    expect(mine?.status).toBe('approved');
  });

  it('create → admin reject with reviewNote → GET shows note', async () => {
    const created = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'Flow reject', amount: 9000 });

    const id = created.body.id;
    await request(app)
      .patch(`/api/requests/${id}/reject`)
      .set(authHeader(adminToken))
      .send({ reviewNote: '予算の都合により却下' });

    const detail = await request(app)
      .get(`/api/requests/${id}`)
      .set(authHeader(employeeToken));

    expect(detail.body.status).toBe('rejected');
    expect(detail.body.reviewNote).toBe('予算の都合により却下');
  });
});

describe('Role visibility isolation', () => {
  let app: Express;
  let users: TestUsers;
  let tokenA: string;
  let tokenB: string;
  let adminToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    tokenA = await login(app, users.employeeA.email);
    tokenB = await login(app, users.employeeB.email);
    adminToken = await login(app, users.admin.email);
  });

  it('isolates employees and allows admin to see all; employee cannot approve others', async () => {
    const reqA = await request(app)
      .post('/api/requests')
      .set(authHeader(tokenA))
      .send({ title: 'A request', amount: 1000 });
    const reqB = await request(app)
      .post('/api/requests')
      .set(authHeader(tokenB))
      .send({ title: 'B request', amount: 2000 });

    const listA = await request(app).get('/api/requests').set(authHeader(tokenA));
    const listB = await request(app).get('/api/requests').set(authHeader(tokenB));
    const listAdmin = await request(app).get('/api/requests').set(authHeader(adminToken));

    expect(listA.body).toHaveLength(1);
    expect(listB.body).toHaveLength(1);
    expect(listAdmin.body).toHaveLength(2);

    const forbidden = await request(app)
      .patch(`/api/requests/${reqB.body.id}/approve`)
      .set(authHeader(tokenA));

    expect(forbidden.status).toBe(403);
    expect(reqA.body.id).not.toBe(reqB.body.id);
  });
});

describe('Amount threshold end to end', () => {
  let app: Express;
  let users: TestUsers;
  let employeeToken: string;

  beforeEach(async () => {
    ({ app, users } = await prepareTestApp());
    employeeToken = await login(app, users.employeeA.email);
  });

  it('assigns 1-stage below 100k and 3-stage at or above', async () => {
    const low = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'Low', amount: 99_999 });

    const atThreshold = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'At threshold', amount: 100_000 });

    const high = await request(app)
      .post('/api/requests')
      .set(authHeader(employeeToken))
      .send({ title: 'High', amount: 150_000 });

    expect(low.body.approvalRoute).toContain('1-stage');
    expect(atThreshold.body.approvalRoute).toContain('3-stage');
    expect(high.body.approvalRoute).toContain('3-stage');
  });
});
