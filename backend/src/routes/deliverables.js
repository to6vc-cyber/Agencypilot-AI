import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { transformDeliverable, toJson } from '../utils/json.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { clientId, status, type } = req.query;
    const where = { client: { userId: req.user.id } };
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;
    if (type) where.type = type;

    const deliverables = await req.prisma.deliverable.findMany({
      where,
      include: { client: { select: { businessName: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ deliverables: deliverables.map(transformDeliverable) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deliverables' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { clientId, title, description, type, status, dueDate, data } = req.body;
    const client = await req.prisma.client.findFirst({ where: { id: clientId, userId: req.user.id } });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const deliverable = await req.prisma.deliverable.create({
      data: {
        clientId, title, description,
        type: type || 'post',
        status: status || 'draft',
        dueDate: dueDate ? new Date(dueDate) : null,
        data: data ? toJson(data) : null
      }
    });
    res.status(201).json({ deliverable: transformDeliverable(deliverable) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create deliverable' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['draft','review','approved','scheduled','published'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const d = await req.prisma.deliverable.findFirst({ where: { id: req.params.id, client: { userId: req.user.id } } });
    if (!d) return res.status(404).json({ error: 'Not found' });

    const updated = await req.prisma.deliverable.update({ where: { id: req.params.id }, data: { status } });
    res.json({ deliverable: transformDeliverable(updated) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const d = await req.prisma.deliverable.findFirst({ where: { id: req.params.id, client: { userId: req.user.id } } });
    if (!d) return res.status(404).json({ error: 'Not found' });
    await req.prisma.deliverable.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete' });
  }
});

export default router;
