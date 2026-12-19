import { Router } from 'express';
import {
  addIncidentTimelineNote,
  createIncident,
  deleteIncident,
  getIncidentById,
  listIncidents,
  updateIncident,
} from '../controllers/incidentController.js';
import { validateBody, validateObjectId } from '../middleware/validate.js';
import {
  addTimelineNoteSchema,
  createIncidentSchema,
  updateIncidentSchema,
} from '../validators/schemas.js';

const router = Router();

router.get('/', listIncidents);
router.get('/:id', validateObjectId('id'), getIncidentById);
router.post('/', validateBody(createIncidentSchema), createIncident);
router.patch('/:id', validateObjectId('id'), validateBody(updateIncidentSchema), updateIncident);
router.post(
  '/:id/timeline',
  validateObjectId('id'),
  validateBody(addTimelineNoteSchema),
  addIncidentTimelineNote
);
router.delete('/:id', validateObjectId('id'), deleteIncident);

export default router;
