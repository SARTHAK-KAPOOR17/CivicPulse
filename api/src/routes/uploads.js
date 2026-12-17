import { Router } from 'express';
import { z } from 'zod';
import { requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { MAX_PHOTO_BYTES, PHOTO_TYPES, presignPhoto } from '../services/uploadService.js';

const schema = z.object({
  contentType: z.enum(Object.keys(PHOTO_TYPES)),
  size: z.number().int().positive().max(MAX_PHOTO_BYTES),
});

export default Router().post('/presign', requireRole('CITIZEN'), validate(schema), async (req, res) => {
  res.json(await presignPhoto(req.user.id, req.body.contentType, req.body.size));
});
