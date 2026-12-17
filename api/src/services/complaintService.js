import { prisma } from '../../../shared/prisma.js';
import { canTransition } from '../../../shared/status.js';
import { HttpError } from '../middleware/error.js';
import { photoKeyPrefix, photoUrl } from './uploadService.js';

const withPhoto = (c) => ({ ...c, photoUrl: photoUrl(c.photoKey) });

export async function createComplaint(user, { title, description, lat, lng, photoKey }) {
  if (photoKey && !photoKey.startsWith(photoKeyPrefix(user.id))) throw new HttpError(400, 'Invalid photoKey');
  const complaint = await prisma.$transaction(async (tx) => {
    const c = await tx.complaint.create({ data: { userId: user.id, title, description, lat, lng, photoKey } });
    await tx.auditLog.create({ data: { complaintId: c.id, fromStatus: null, toStatus: 'NEW', actor: user.id } });
    return c;
  });
  return withPhoto(complaint);
}

export async function listMine(userId) {
  const rows = await prisma.complaint.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  return rows.map(withPhoto);
}

function canView(user, c) {
  if (user.role === 'ADMIN' || c.userId === user.id) return true;
  return user.role === 'OFFICER' && c.departmentId != null && c.departmentId === user.departmentId;
}

export async function getComplaint(user, id) {
  const c = await prisma.complaint.findUnique({
    where: { id },
    include: { audits: { orderBy: { at: 'asc' } } },
  });
  if (!c) throw new HttpError(404, 'Complaint not found');
  if (!canView(user, c)) throw new HttpError(403, 'Forbidden');
  return withPhoto(c);
}

export async function changeStatus(user, id, { status, note, rejectReason }) {
  const c = await prisma.complaint.findUnique({ where: { id } });
  if (!c) throw new HttpError(404, 'Complaint not found');
  if (user.role !== 'ADMIN' && !(c.departmentId && c.departmentId === user.departmentId)) throw new HttpError(403, 'Forbidden');
  if (!canTransition(c.status, status)) throw new HttpError(409, `Cannot move ${c.status} to ${status}`);

  return prisma.$transaction(async (tx) => {
    // Conditional update guards against two officers racing on the same complaint.
    const { count } = await tx.complaint.updateMany({
      where: { id, status: c.status },
      data: {
        status,
        rejectReason: status === 'REJECTED' ? rejectReason : undefined,
        resolvedAt: status === 'RESOLVED' ? new Date() : undefined,
      },
    });
    if (count === 0) throw new HttpError(409, 'Complaint status changed, retry');
    await tx.auditLog.create({ data: { complaintId: id, fromStatus: c.status, toStatus: status, actor: user.id, note } });
    return withPhoto(await tx.complaint.findUnique({ where: { id } }));
  });
}
