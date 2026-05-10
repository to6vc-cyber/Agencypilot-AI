import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { transformCalendar, transformPost } from '../utils/json.js';

const router = Router();
router.use(authenticate);

// GET /api/calendars
router.get('/', async (req, res) => {
  try {
    const { clientId } = req.query;
    const where = {};
    if (clientId) where.clientId = clientId;

    // Get calendars for user's clients only
    const calendars = await req.prisma.contentCalendar.findMany({
      where: {
        ...where,
        client: { userId: req.user.id }
      },
      include: {
        client: { select: { businessName: true, id: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ calendars: calendars.map(transformCalendar) });
  } catch (error) {
    console.error('Get calendars error:', error);
    res.status(500).json({ error: 'Failed to fetch calendars' });
  }
});

// GET /api/calendars/:id
router.get('/:id', async (req, res) => {
  try {
    const calendar = await req.prisma.contentCalendar.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } },
      include: {
        client: { select: { businessName: true, brandTone: true, platforms: true } }
      }
    });

    if (!calendar) {
      return res.status(404).json({ error: 'Calendar not found' });
    }

    // Get posts for this calendar
    const posts = await req.prisma.generatedPost.findMany({
      where: { calendarId: calendar.id },
      orderBy: { day: 'asc' }
    });

    const transformed = transformCalendar(calendar);
    res.json({ calendar: transformed, posts: posts.map(transformPost) });
  } catch (error) {
    console.error('Get calendar error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar' });
  }
});

// PATCH /api/calendars/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['draft', 'review', 'approved'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const calendar = await req.prisma.contentCalendar.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } }
    });

    if (!calendar) {
      return res.status(404).json({ error: 'Calendar not found' });
    }

    const updated = await req.prisma.contentCalendar.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.json({ message: 'Calendar status updated', calendar: transformCalendar(updated) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update calendar status' });
  }
});

// DELETE /api/calendars/:id
router.delete('/:id', async (req, res) => {
  try {
    const calendar = await req.prisma.contentCalendar.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } }
    });

    if (!calendar) {
      return res.status(404).json({ error: 'Calendar not found' });
    }

    await req.prisma.generatedPost.deleteMany({ where: { calendarId: calendar.id } });
    await req.prisma.contentCalendar.delete({ where: { id: req.params.id } });

    res.json({ message: 'Calendar deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete calendar' });
  }
});

export default router;
