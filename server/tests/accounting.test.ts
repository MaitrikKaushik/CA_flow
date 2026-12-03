import request from 'supertest';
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

describe('Accounting & Journal Entry Integrity Suite', () => {
  let token: string;
  let businessId: string;

  beforeAll(async () => {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Secret123!', salt);

    const user = await User.create({
      name: 'Accountant Test',
      email: `acct.${Date.now()}@example.com`,
      passwordHash,
      status: 'ACTIVE',
    });

    const biz = await Business.create({
      name: 'Precision Testing Ltd',
      legalName: 'Precision Testing Ltd',
      gstin: '27AABCZ9999Z1Z9',
      pan: 'AABCZ9999Z',
      ownerId: user._id,
    });
    businessId = biz._id.toString();

    await Membership.create({
      userId: user._id,
      businessId: biz._id,
      role: 'ACCOUNTANT',
    });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: 'Secret123!' });
    token = res.body.data.token;
  });

  it('Rejects UNBALANCED journal entry where debits != credits (HTTP 400)', async () => {
    const res = await request(app)
      .post(`/api/v1/businesses/${businessId}/accounting/journal-entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        entryNumber: 'JV-FAIL-01',
        date: '2026-11-27',
        description: 'Unbalanced purchase test',
        reference: 'REF-01',
        lines: [
          { accountCode: '5000', accountName: 'Raw Materials', debitPaise: 500000, creditPaise: 0 },
          { accountCode: '1010', accountName: 'HDFC Bank', debitPaise: 0, creditPaise: 400000 }, // Discrepancy of 100000 paise
        ],
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(JSON.stringify(res.body)).toContain('Debits must mathematically equal Total Credits');
  });

  it('Accepts BALANCED journal entry where debits == credits (HTTP 201)', async () => {
    const res = await request(app)
      .post(`/api/v1/businesses/${businessId}/accounting/journal-entries`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        entryNumber: 'JV-PASS-01',
        date: '2026-11-27',
        description: 'Balanced purchase voucher',
        reference: 'REF-02',
        lines: [
          { accountCode: '5000', accountName: 'Raw Materials', debitPaise: 500000, creditPaise: 0 },
          { accountCode: '1010', accountName: 'HDFC Bank', debitPaise: 0, creditPaise: 500000 },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.entryNumber).toBe('JV-PASS-01');
  });

  it('GET /accounting/accounts returns valid Chart of Accounts', async () => {
    const res = await request(app)
      .get(`/api/v1/businesses/${businessId}/accounting/accounts`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(10);
  });
});
