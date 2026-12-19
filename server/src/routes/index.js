import { Router } from 'express';
import serviceRoutes from './serviceRoutes.js';
import incidentRoutes from './incidentRoutes.js';
import deploymentRoutes from './deploymentRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'CloudPulse API is healthy',
    data: {
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/dashboard', dashboardRoutes);
router.use('/services', serviceRoutes);
router.use('/incidents', incidentRoutes);
router.use('/deployments', deploymentRoutes);

export default router;
