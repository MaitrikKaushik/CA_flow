import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { User } from '../src/models/User';
import { Business } from '../src/models/Business';
import { Membership } from '../src/models/Membership';
import bcrypt from 'bcryptjs';

const app = createApp();

beforeAll(async () => {
  await connectDatabase();
});

afterAll(async () => {
  await disconnectDatabase();
});

describe('Multi-Tenant Business Data Isolation Suite', () => {
  let tokenUserA: string;
  let tokenUserB: string;
  let businessAId: string;
  let businessBId: string;

  beforeAll(async () => {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Secret123!', salt);

    // Create User A
    const userA = await User.create({
      name: 'Owner Company A',
      email: `userA.${Date.now()}@example.com`,
      passwordHash,
      status: 'ACTIVE',
    });

    // Create User B
    const userB = await User.create({
      name: 'Owner Company B',
      email: `userB.${Date.now()}@example.com`,
      passwordHash,
      status: 'ACTIVE',
    });

    // Create Business A
    const bizA = await Business.create({
      name: 'Company A Pvt Ltd',
      legalName: 'Company A Pvt Ltd',
      gstin: '27AABCA1111A1Z1',
      pan: 'AABCA1111A',
      ownerId: userA._id,
    });
    businessAId = bizA._id.toString();

    // Create Business B
    const bizB = await Business.create({
      name: 'Company B Pvt Ltd',
      legalName: 'Company B Pvt Ltd',
      gstin: '27AABCB2222B1Z2',
      pan: 'AABCB2222B',
      ownerId: userB._id,
    });
    businessBId = bizB._id.toString();

    // Membership: User A in Business A
    await Membership.create({
      userId: userA._id,
      businessId: bizA._id,
      role: 'OWNER',
    });

    // Membership: User B in Business B
    await Membership.create({
      userId: userB._id,
      businessId: bizB._id,
      role: 'OWNER',
    });

    // Login User A
    const resA = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: userA.email, password: 'Secret123!' });
    tokenUserA = resA.body.data.token;

    // Login User B
    const resB = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: userB.email, password: 'Secret123!' });
    tokenUserB = resB.body.data.token;
  });

  it('User A CAN access Business A dashboard summary', async () => {
    const res = await request(app)
      .get(`/api/v1/businesses/${businessAId}/dashboard/summary`)
      .set('Authorization', `Bearer ${tokenUserA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.kpis).toBeDefined();
  });

  it('User B CANNOT access Business A dashboard summary (HTTP 403 Forbidden)', async () => {
    const res = await request(app)
      .get(`/api/v1/businesses/${businessAId}/dashboard/summary`)
      .set('Authorization', `Bearer ${tokenUserB}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Access denied');
  });

  it('Unauthenticated request is rejected with HTTP 401 Unauthorized', async () => {
    const res = await request(app).get(`/api/v1/businesses/${businessAId}/dashboard/summary`);
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
