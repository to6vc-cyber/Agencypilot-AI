import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { validate, clientSchema } from '../middleware/validate.js';
import { transformClient, toJson } from '../utils/json.js';

const router = Router();

router.use(authenticate);

const accessibleClientWhere = (userId, id) => ({
  ...(id ? { id } : {}),
  OR: [
    { userId },
    { taskAssignments: { some: { assignedToId: userId } } },
    { taskAssignments: { some: { assignedById: userId } } }
  ]
});

// GET /api/clients
router.get('/', async (req, res) => {
  try {
    const clients = await req.prisma.client.findMany({
      where: accessibleClientWhere(req.user.id),
      include: {
        user: { select: { id: true, name: true, email: true } },
        _count: {
          select: {
            strategies: true,
            contentCalendars: true,
            generatedPosts: true,
            deliverables: true,
            taskAssignments: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ clients: clients.map(transformClient) });
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

// GET /api/clients/:id
router.get('/:id', async (req, res) => {
  try {
    const client = await req.prisma.client.findFirst({
      where: accessibleClientWhere(req.user.id, req.params.id),
      include: {
        user: { select: { id: true, name: true, email: true } },
        strategies: { orderBy: { createdAt: 'desc' }, take: 10 },
        contentPillars: true,
        contentCalendars: { orderBy: { createdAt: 'desc' }, take: 5 },
        generatedPosts: { orderBy: { createdAt: 'desc' }, take: 20 },
        deliverables: { orderBy: { createdAt: 'desc' }, take: 10 },
        taskAssignments: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            assignedBy: { select: { id: true, name: true, email: true, avatar: true } },
            assignedTo: { select: { id: true, name: true, email: true, avatar: true } }
          }
        },
        _count: {
          select: {
            strategies: true,
            contentCalendars: true,
            generatedPosts: true,
            deliverables: true,
            taskAssignments: true
          }
        }
      }
    });

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Transform all nested JSON fields
    const transformed = transformClient(client);
    if (transformed.strategies) {
      const { transformStrategy } = await import('../utils/json.js');
      transformed.strategies = transformed.strategies.map(transformStrategy);
    }
    if (transformed.contentPillars) {
      const { transformPillar } = await import('../utils/json.js');
      transformed.contentPillars = transformed.contentPillars.map(transformPillar);
    }
    if (transformed.contentCalendars) {
      const { transformCalendar } = await import('../utils/json.js');
      transformed.contentCalendars = transformed.contentCalendars.map(transformCalendar);
    }
    if (transformed.generatedPosts) {
      const { transformPost } = await import('../utils/json.js');
      transformed.generatedPosts = transformed.generatedPosts.map(transformPost);
    }
    if (transformed.deliverables) {
      const { transformDeliverable } = await import('../utils/json.js');
      transformed.deliverables = transformed.deliverables.map(transformDeliverable);
    }

    res.json({ client: transformed });
  } catch (error) {
    console.error('Get client error:', error);
    res.status(500).json({ error: 'Failed to fetch client' });
  }
});

// POST /api/clients
router.post('/', validate(clientSchema), async (req, res) => {
  try {
    const data = { ...req.body, userId: req.user.id };
    // Serialize platforms array for SQLite
    if (Array.isArray(data.platforms)) {
      data.platforms = toJson(data.platforms);
    }

    const client = await req.prisma.client.create({ data });

    res.status(201).json({ message: 'Client created successfully', client: transformClient(client) });
  } catch (error) {
    console.error('Create client error:', error);
    res.status(500).json({ error: 'Failed to create client' });
  }
});

// PUT /api/clients/:id
router.put('/:id', validate(clientSchema), async (req, res) => {
  try {
    const existing = await req.prisma.client.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Client not found' });
    }

    const data = { ...req.body };
    if (Array.isArray(data.platforms)) {
      data.platforms = toJson(data.platforms);
    }

    const client = await req.prisma.client.update({
      where: { id: req.params.id },
      data
    });

    res.json({ message: 'Client updated successfully', client: transformClient(client) });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ error: 'Failed to update client' });
  }
});

// DELETE /api/clients/:id
router.delete('/:id', async (req, res) => {
  try {
    const existing = await req.prisma.client.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Client not found' });
    }

    await req.prisma.client.delete({ where: { id: req.params.id } });

    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ error: 'Failed to delete client' });
  }
});

export default router;
