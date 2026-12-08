const request = require('supertest');
const app = require('../app');
const db = require('../config/db');
const { loginAs } = require('./helpers/session');

afterAll(async () => {
  await db.end();
});

describe('public routes', () => {
  it('GET /health reports ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('anonymous access', () => {
  it('redirects an anonymous user away from /consultations', async () => {
    const res = await request(app).get('/consultations');
    expect([302, 303]).toContain(res.status);
    expect(res.headers.location).toBe('/login');
  });
});

describe('POST /consultations/book as student1', () => {
  let s1;
  beforeAll(async () => {
    s1 = await loginAs('student1');
  });

  it('rejects an invalid topic_agenda with 422', async () => {
    const res = await s1.post('/consultations/book').type('form').send({
      faculty_id: '3',
      consultation_date: '2026-12-20',
      time_slot: '10:00 AM - 10:30 AM',
      subject_code: 'CCIT 106',
      topic_agenda: 'abc'
    });
    expect(res.status).toBe(422);
    expect(res.text).toContain('Topic agenda must be 5–255 characters.');
  });

  it('redirects with 303 after a valid booking', async () => {
    const res = await s1.post('/consultations/book').type('form').send({
      faculty_id: '3',
      consultation_date: '2026-12-21',
      time_slot: '11:00 AM - 11:30 AM',
      subject_code: 'CCIT 106',
      topic_agenda: 'Final defense consultation'
    });
    expect(res.status).toBe(303);
    expect(res.headers.location).toBe('/consultations');
  });
});

describe('ownership and roles', () => {
  it('student2 cannot read student1 consultation slip CONS-TEST-0007', async () => {
    const s2 = await loginAs('student2');
    const res = await s2.get('/consultations/slip/CONS-TEST-0007');
    expect(res.status).toBe(404);
  });

  it('student1 can read their own consultation slip CONS-TEST-0007', async () => {
    const s1 = await loginAs('student1');
    const res = await s1.get('/consultations/slip/CONS-TEST-0007');
    expect(res.status).toBe(200);
    expect(res.text).toContain('CONS-TEST-0007');
  });

  it('a student is refused the /admin/dashboard page with 403', async () => {
    const s1 = await loginAs('student1');
    const res = await s1.get('/admin/dashboard');
    expect(res.status).toBe(403);
  });

  it('admin can open /admin/dashboard', async () => {
    const admin = await loginAs('admin1');
    const res = await admin.get('/admin/dashboard');
    expect(res.status).toBe(200);
  });
});