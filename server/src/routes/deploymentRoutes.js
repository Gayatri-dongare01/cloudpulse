import { Router } from 'express';
import {
  createDeployment,
  deleteDeployment,
  listDeployments,
} from '../controllers/deploymentController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import { createDeploymentSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', listDeployments);
router.post('/', validateBody(createDeploymentSchema), createDeployment);
router.delete('/:id', validateObjectId('id'), deleteDeployment);

export default router;
