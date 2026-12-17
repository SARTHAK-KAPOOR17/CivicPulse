import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { changeStatus, createComplaint, getComplaint, listMine } from '../services/complaintService.js';

const createSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(5).max(2000),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  photoKey: z.string().max(200).optional(),
});
const statusSchema = z
  .object({
    status: z.enum(['IN_PROGRESS', 'RESOLVED', 'REJECTED']), // officers never set system statuses
    note: z.string().max(500).optional(),
    rejectReason: z.string().trim().min(1).max(500).optional(),
  })
  .refine((b) => b.status !== 'REJECTED' || b.rejectReason, { message: 'rejectReason required', path: ['rejectReason'] });

const router = Router();
router.post('/', requireRole('CITIZEN'), validate(createSchema), async (req, res) => {
  res.status(201).json({ complaint: await createComplaint(req.user, req.body) });
});
router.get('/mine', requireRole('CITIZEN'), async (req, res) => {
  res.json({ complaints: await listMine(req.user.id) });
});
router.get('/:id', requireAuth, async (req, res) => {
  res.json({ complaint: await getComplaint(req.user, req.params.id) });
});
router.patch('/:id/status', requireRole('OFFICER', 'ADMIN'), validate(statusSchema), async (req, res) => {
  res.json({ complaint: await changeStatus(req.user, req.params.id, req.body) });
});

export default router;
