import { Router } from 'express';
import {
  createService,
  deleteService,
  getServiceById,
  listServices,
  updateService,
} from '../controllers/serviceController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import { createServiceSchema, updateServiceSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', listServices);
router.get('/:id', validateObjectId('id'), getServiceById);
router.post('/', validateBody(createServiceSchema), createService);
router.patch('/:id', validateObjectId('id'), validateBody(updateServiceSchema), updateService);
router.delete('/:id', validateObjectId('id'), deleteService);

export default router;
