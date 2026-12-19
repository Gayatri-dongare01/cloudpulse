import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Deployment } from '../src/models/Deployment.js';
import { Incident } from '../src/models/Incident.js';
import { Service } from '../src/models/Service.js';

const TEST_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/cloudpulse_test';
const app = createApp();

describe('CloudPulse API Integration Tests', () => {
  before(async () => {
    await connectDatabase(TEST_URI);
  });

  beforeEach(async () => {
    await Promise.all([
      Deployment.deleteMany({}),
      Incident.deleteMany({}),
      Service.deleteMany({}),
    ]);
  });

  after(async () => {
    await Promise.all([
      Deployment.deleteMany({}),
      Incident.deleteMany({}),
      Service.deleteMany({}),
    ]);
    await disconnectDatabase();
  });

  it('GET /api/health returns 200 and service status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(typeof res.body.data.uptimeSeconds, 'number');
  });

  it('validates service creation, rejects invalid input and duplicates', async () => {
    const badRes = await request(app).post('/api/services').send({ name: 'A' });
    assert.equal(badRes.statusCode, 400);
    assert.equal(badRes.body.success, false);

    const payload = {
      name: 'Edge Ingress Proxy',
      description: 'Routes incoming HTTPS traffic across clusters',
      ownerTeam: 'Platform Core',
      environment: 'production',
    };

    const created = await request(app).post('/api/services').send(payload);
    assert.equal(created.statusCode, 201);
    assert.equal(created.body.data.slug, 'edge-ingress-proxy');

    const duplicate = await request(app).post('/api/services').send(payload);
    assert.equal(duplicate.statusCode, 409);
  });

  it('rejects malformed MongoDB ObjectIds with 400', async () => {
    const res = await request(app).get('/api/services/not-a-valid-id');
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  });

  it('syncs service status on SEV-1 incident creation and resolution with MTTR', async () => {
    const svcRes = await request(app).post('/api/services').send({
      name: 'Checkout Worker',
      description: 'Processes payment confirmations',
      ownerTeam: 'Payments',
    });
    const serviceId = svcRes.body.data._id;

    // Creating a SEV-1 incident should mark the service as outage
    const incRes = await request(app).post('/api/incidents').send({
      title: 'Redis connection pool exhausted',
      description: 'Worker pods failing with ETIMEDOUT against Redis primary.',
      service: serviceId,
      severity: 'SEV-1',
      commander: 'Gayatri Dongare',
    });

    assert.equal(incRes.statusCode, 201);
    assert.match(incRes.body.data.incidentKey, /^INC-\d+/);
    assert.equal(incRes.body.data.timeline.length, 1);

    const impactedSvc = await request(app).get(`/api/services/${serviceId}`);
    assert.equal(impactedSvc.body.data.status, 'outage');

    // Adding a timeline note
    const noteRes = await request(app)
      .post(`/api/incidents/${incRes.body.data._id}/timeline`)
      .send({ author: 'Gayatri Dongare', message: 'Increased maxclients to 2048.' });
    assert.equal(noteRes.statusCode, 201);
    assert.equal(noteRes.body.data.timeline.length, 2);

    // Resolving the incident should compute MTTR and restore service to operational
    const resolvedRes = await request(app)
      .patch(`/api/incidents/${incRes.body.data._id}`)
      .send({
        status: 'resolved',
        rootCause: 'Connection pool leak in retry loop',
      });

    assert.equal(resolvedRes.statusCode, 200);
    assert.equal(resolvedRes.body.data.status, 'resolved');
    assert.ok(resolvedRes.body.data.mttrMinutes >= 1);
    assert.ok(resolvedRes.body.data.resolvedAt);

    const restoredSvc = await request(app).get(`/api/services/${serviceId}`);
    assert.equal(restoredSvc.body.data.status, 'operational');
  });

  it('logs deployments, validates commit SHA, and aggregates dashboard summary', async () => {
    const svcRes = await request(app).post('/api/services').send({
      name: 'Auth Service',
      description: 'Issues OAuth2 tokens',
      ownerTeam: 'Security',
    });
    const serviceId = svcRes.body.data._id;

    const badDep = await request(app).post('/api/deployments').send({
      service: serviceId,
      version: 'v1.0.0',
      commitSha: 'not-hex!',
      deployedBy: 'CI Bot',
    });
    assert.equal(badDep.statusCode, 400);

    const depRes = await request(app).post('/api/deployments').send({
      service: serviceId,
      version: 'v1.4.2',
      commitSha: 'a1b2c3d',
      deployedBy: 'Gayatri Dongare',
      status: 'succeeded',
      durationSeconds: 45,
      notes: 'Token rotation fix',
    });
    assert.equal(depRes.statusCode, 201);

    const summaryRes = await request(app).get('/api/dashboard/summary');
    assert.equal(summaryRes.statusCode, 200);
    assert.equal(summaryRes.body.data.kpis.totalServices, 1);
    assert.equal(summaryRes.body.data.kpis.operationalCount, 1);
    assert.equal(summaryRes.body.data.recentDeployments.length, 1);
  });
});
