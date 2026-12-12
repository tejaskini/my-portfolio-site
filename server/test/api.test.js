import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

Object.assign(process.env, {
  ADMIN_EMAIL: 'admin@test.dev', ADMIN_PASSWORD: 'secret123', JWT_SECRET: 'test-secret',
  CLIENT_ORIGIN: 'https://portfolio.test',
  COOKIE_SECURE: 'true', COOKIE_SAME_SITE: 'none',
  UPLOAD_DIR: (await import('node:os')).tmpdir() + '/portfolio-test-uploads',
});
const { createApp, seed } = await import('../src/index.js');

let mongo, app, cookie;
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await seed();
  app = createApp();
});
after(async () => { await mongoose.disconnect(); await mongo.stop(); });

test('health endpoint is public', async () => {
  const res = await request(app).get('/health').expect(200);
  assert.deepEqual(res.body, { status: 'ok' });
});

test('allows credentialed requests from the configured frontend origin', async () => {
  const res = await request(app)
    .options('/api/auth/login')
    .set('Origin', 'https://portfolio.test')
    .set('Access-Control-Request-Method', 'POST')
    .set('Access-Control-Request-Headers', 'content-type')
    .expect(204);
  assert.equal(res.headers['access-control-allow-origin'], 'https://portfolio.test');
  assert.equal(res.headers['access-control-allow-credentials'], 'true');
});

test('login rejects bad password, accepts good one', async () => {
  await request(app).post('/api/auth/login').send({ email: 'admin@test.dev', password: 'nope' }).expect(401);
  const res = await request(app).post('/api/auth/login').send({ email: 'admin@test.dev', password: 'secret123' }).expect(200);
  cookie = res.headers['set-cookie'];
  assert.match(cookie[0], /; Secure/i);
  assert.match(cookie[0], /SameSite=None/i);
  await request(app).get('/api/auth/me').set('Cookie', cookie).expect(200);
});

test('logout expires the auth cookie with matching cross-site attributes', async () => {
  const res = await request(app).post('/api/auth/logout').set('Cookie', cookie).expect(200);
  const clearedCookie = res.headers['set-cookie'][0];
  assert.match(clearedCookie, /; Secure/i);
  assert.match(clearedCookie, /SameSite=None/i);
  assert.match(clearedCookie, /Path=\//i);
  assert.match(clearedCookie, /Expires=/i);
});

test('writes require admin', async () => {
  await request(app).post('/api/projects').send({ title: 'X' }).expect(401);
  await request(app).put('/api/profile').send({ name: 'Hacker' }).expect(401);
  await request(app).put('/api/profile').set('Cookie', cookie).send({ availability: 'nope' }).expect(400);
  const prof = await request(app).put('/api/profile').set('Cookie', cookie).send({ availability: 'busy' }).expect(200);
  assert.equal(prof.body.availability, 'busy');
  await request(app).get('/api/messages').expect(401);
  const p = await request(app).post('/api/projects').set('Cookie', cookie).send({ title: 'My App' }).expect(201);
  assert.equal(p.body.slug, 'my-app');
  await request(app).get('/api/projects/my-app').expect(200);
  await request(app).put(`/api/projects/${p.body._id}`).set('Cookie', cookie).send({ liveUrl: 'https://x.dev' }).expect(200);
  await request(app).delete(`/api/projects/${p.body._id}`).set('Cookie', cookie).expect(204);
});

test('draft blogs hidden from public, visible to admin', async () => {
  await request(app).post('/api/blogs').set('Cookie', cookie).send({ title: 'Draft Post' }).expect(201);
  const pub = await request(app).get('/api/blogs').expect(200);
  assert.ok(!pub.body.some((b) => b.slug === 'draft-post'));
  await request(app).get('/api/blogs/draft-post').expect(404);
  const adm = await request(app).get('/api/blogs').set('Cookie', cookie).expect(200);
  const draft = adm.body.find((b) => b.slug === 'draft-post');
  const live = await request(app).put(`/api/blogs/${draft._id}`).set('Cookie', cookie).send({ published: true }).expect(200);
  assert.ok(live.body.publishedAt);
});

test('certificates are public and managed by admins', async () => {
  const certificate = {
    title: 'Frontend Development',
    category: 'Community Workshop',
    issuer: 'Learning Institute',
    issueDate: '2025-01-15',
    credentialUrl: 'https://example.com/certificate',
  };
  await request(app).post('/api/certificates').send(certificate).expect(401);
  const created = await request(app).post('/api/certificates').set('Cookie', cookie).send(certificate).expect(201);
  assert.equal(created.body.category, 'Community Workshop');

  const publicItems = await request(app).get('/api/certificates').expect(200);
  assert.ok(publicItems.body.some((item) => item._id === created.body._id));

  await request(app).post('/api/certificates').set('Cookie', cookie)
    .send({ title: 'Missing category', issuer: 'Learning Institute' }).expect(400);
  await request(app).put(`/api/certificates/${created.body._id}`).set('Cookie', cookie)
    .send({ category: 'Custom Professional Training' }).expect(200);
  await request(app).delete(`/api/certificates/${created.body._id}`).set('Cookie', cookie).expect(204);
});

test('contact form: validates, stores, admin can read', async () => {
  await request(app).post('/api/messages').send({ name: 'A', email: 'bad', body: 'hi' }).expect(400);
  await request(app).post('/api/messages').send({ name: 'A', email: 'a@b.co', body: 'hi' }).expect(201);
  const msgs = await request(app).get('/api/messages').set('Cookie', cookie).expect(200);
  assert.equal(msgs.body.length, 1);
});

test('upload rejects bad type, accepts png', async () => {
  await request(app).post('/api/upload').set('Cookie', cookie).attach('file', Buffer.from('x'), { filename: 'a.exe', contentType: 'application/x-msdownload' }).expect(400);
  await request(app).post('/api/upload').attach('file', Buffer.from('x'), { filename: 'a.png', contentType: 'image/png' }).expect(401);
  const res = await request(app).post('/api/upload').set('Cookie', cookie).attach('file', Buffer.from('x'), { filename: 'a.png', contentType: 'image/png' }).expect(201);
  assert.match(res.body.url, /^\/uploads\/.+\.png$/);
});
