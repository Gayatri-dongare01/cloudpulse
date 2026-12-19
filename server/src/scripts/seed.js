import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Deployment } from '../models/Deployment.js';
import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';

export async function seedDatabase() {
  await Promise.all([
    Deployment.deleteMany({}),
    Incident.deleteMany({}),
    Service.deleteMany({}),
  ]);

  const services = await Service.insertMany([
    {
      name: 'API Gateway Edge',
      slug: 'api-gateway-edge',
      description: 'Primary ingress proxy, TLS termination, and JWT token verification layer.',
      environment: 'production',
      region: 'ap-south-1',
      ownerTeam: 'Platform Core',
      status: 'degraded',
      slaTarget: 99.99,
      uptimePercent: 99.84,
      latencyMs: 84,
      repoUrl: 'https://github.com/example/api-gateway',
      runbookUrl: 'https://runbooks.example.dev/api-gateway',
    },
    {
      name: 'Auth & Identity Service',
      slug: 'auth-identity-service',
      description: 'OAuth2, SSO, and RBAC session issuance microservice backed by Redis and MongoDB.',
      environment: 'production',
      region: 'ap-south-1',
      ownerTeam: 'Security & IAM',
      status: 'operational',
      slaTarget: 99.95,
      uptimePercent: 99.98,
      latencyMs: 31,
      repoUrl: 'https://github.com/example/auth-service',
    },
    {
      name: 'Kubernetes Telemetry Collector',
      slug: 'kubernetes-telemetry-collector',
      description: 'Ingests Prometheus metrics, node heartbeats, and pod crash alerts from clusters.',
      environment: 'production',
      region: 'us-east-1',
      ownerTeam: 'Observability SRE',
      status: 'outage',
      slaTarget: 99.9,
      uptimePercent: 99.12,
      latencyMs: 245,
    },
    {
      name: 'Billing & Metering Worker',
      slug: 'billing-metering-worker',
      description: 'Aggregates hourly cloud compute usage and generates customer invoices.',
      environment: 'production',
      region: 'eu-west-1',
      ownerTeam: 'FinOps Engineering',
      status: 'operational',
      slaTarget: 99.9,
      uptimePercent: 99.97,
      latencyMs: 52,
    },
    {
      name: 'Staging Preview Provisioner',
      slug: 'staging-preview-provisioner',
      description: 'Spins up ephemeral PR preview environments on Frigga Cloud clusters.',
      environment: 'staging',
      region: 'ap-south-1',
      ownerTeam: 'Developer Experience',
      status: 'maintenance',
      slaTarget: 99.0,
      uptimePercent: 99.4,
      latencyMs: 68,
    },
  ]);

  const [gateway, auth, telemetry, billing, staging] = services;
  const now = Date.now();
  const minutesAgo = (mins) => new Date(now - mins * 60000);

  await Incident.insertMany([
    {
      incidentKey: 'INC-1042',
      title: 'Telemetry ingestion queue backlog in us-east-1',
      description:
        'Kafka consumer lag spiked above 120k events after burst autoscaling on worker nodes.',
      service: telemetry._id,
      severity: 'SEV-1',
      status: 'investigating',
      commander: 'Gayatri Dongare',
      impactSummary: 'Delayed cluster health metrics by 6 minutes for US-East tenants.',
      createdAt: minutesAgo(38),
      timeline: [
        {
          author: 'Alertmanager',
          message: 'Incident triggered: Consumer lag exceeded threshold (> 50,000 messages).',
          statusAtTime: 'open',
          createdAt: minutesAgo(38),
        },
        {
          author: 'Gayatri Dongare',
          message: 'Scaled telemetry-worker deployment from 4 to 10 replicas; inspecting partition skew.',
          statusAtTime: 'investigating',
          createdAt: minutesAgo(21),
        },
      ],
    },
    {
      incidentKey: 'INC-1041',
      title: 'Elevated p95 latency on API Gateway Edge',
      description:
        'Upstream connection pool saturation observed following v2.14.0 rollout.',
      service: gateway._id,
      severity: 'SEV-2',
      status: 'mitigated',
      commander: 'Aarav Mehta',
      impactSummary: 'Approx. 4% of public API calls experiencing > 400ms latency.',
      createdAt: minutesAgo(95),
      timeline: [
        {
          author: 'Aarav Mehta',
          message: 'Incident opened from synthetic latency check alert.',
          statusAtTime: 'open',
          createdAt: minutesAgo(95),
        },
        {
          author: 'Aarav Mehta',
          message: 'Increased upstream keepalive pool size and rolled back canary weight to 10%.',
          statusAtTime: 'mitigated',
          createdAt: minutesAgo(48),
        },
      ],
    },
    {
      incidentKey: 'INC-1039',
      title: 'Transient JWT JWKS cache miss on Auth nodes',
      description:
        'Short-lived Redis connection reset caused fallback to origin JWKS endpoint for 9 minutes.',
      service: auth._id,
      severity: 'SEV-3',
      status: 'resolved',
      commander: 'Neha Kulkarni',
      impactSummary: 'Zero failed logins; slight increase in token verification latency.',
      rootCause: 'Idle TCP keepalive timeout mismatch between Redis proxy and Node.js client.',
      createdAt: minutesAgo(420),
      resolvedAt: minutesAgo(402),
      mttrMinutes: 18,
      timeline: [
        {
          author: 'Neha Kulkarni',
          message: 'Investigating Redis ECONNRESET warnings in auth pods.',
          statusAtTime: 'investigating',
          createdAt: minutesAgo(415),
        },
        {
          author: 'Neha Kulkarni',
          message: 'Enabled local in-memory JWKS cache fallback and verified steady p99.',
          statusAtTime: 'resolved',
          createdAt: minutesAgo(402),
        },
      ],
    },
  ]);

  await Deployment.insertMany([
    {
      service: gateway._id,
      version: 'v2.14.0',
      commitSha: '9f3c21a',
      environment: 'production',
      deployedBy: 'Aarav Mehta',
      status: 'rolled_back',
      durationSeconds: 74,
      notes: 'Canary rolled back after p95 latency regression detected.',
      deployedAt: minutesAgo(110),
    },
    {
      service: auth._id,
      version: 'v1.19.4',
      commitSha: '4d8b10e',
      environment: 'production',
      deployedBy: 'Neha Kulkarni',
      status: 'succeeded',
      durationSeconds: 52,
      notes: 'Added JWKS local fallback cache and health probe tuning.',
      deployedAt: minutesAgo(390),
    },
    {
      service: billing._id,
      version: 'v3.2.1',
      commitSha: 'c71e84b',
      environment: 'production',
      deployedBy: 'Rohan Desai',
      status: 'succeeded',
      durationSeconds: 68,
      notes: 'Optimized monthly invoice batch aggregation query.',
      deployedAt: minutesAgo(720),
    },
    {
      service: staging._id,
      version: 'v0.9.8-rc2',
      commitSha: 'a19d55f',
      environment: 'staging',
      deployedBy: 'Gayatri Dongare',
      status: 'succeeded',
      durationSeconds: 41,
      notes: 'Maintenance window upgrade for container runtime.',
      deployedAt: minutesAgo(180),
    },
  ]);

  return {
    servicesCount: services.length,
    incidentsCount: 3,
    deploymentsCount: 4,
  };
}

// Run directly via `npm run seed`
const isDirectExecution =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectExecution) {
  connectDatabase(env.mongoUri)
    .then(() => seedDatabase())
    .then((summary) => {
      console.log('[SEED] Seeded CloudPulse MongoDB database:', summary);
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch(async (error) => {
      console.error('[SEED] Failed to seed database:', error.message);
      await disconnectDatabase();
      process.exit(1);
    });
}
