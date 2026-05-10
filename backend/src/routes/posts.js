import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { transformPost, toJson } from '../utils/json.js';

const router = Router();
router.use(authenticate);

// GET /api/posts
router.get('/', async (req, res) => {
  try {
    const { clientId, status, platform } = req.query;
    const where = { client: { userId: req.user.id } };
    if (clientId) where.clientId = clientId;
    if (status) where.status = status;
    if (platform) where.platform = platform;

    const posts = await req.prisma.generatedPost.findMany({
      where,
      include: { client: { select: { businessName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    res.json({ posts: posts.map(transformPost) });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// GET /api/posts/:id
router.get('/:id', async (req, res) => {
  try {
    const post = await req.prisma.generatedPost.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } },
      include: { client: { select: { businessName: true, brandTone: true } } }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    res.json({ post: transformPost(post) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// PATCH /api/posts/:id
router.patch('/:id', async (req, res) => {
  try {
    const { caption, hook, cta, hashtags, status, visualDirection, scheduledDate } = req.body;

    const post = await req.prisma.generatedPost.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const updateData = {};
    if (caption !== undefined) updateData.caption = caption;
    if (hook !== undefined) updateData.hook = hook;
    if (cta !== undefined) updateData.cta = cta;
    if (hashtags !== undefined) updateData.hashtags = toJson(hashtags);
    if (status !== undefined) updateData.status = status;
    if (visualDirection !== undefined) updateData.visualDirection = visualDirection;
    if (scheduledDate !== undefined) updateData.scheduledDate = new Date(scheduledDate);

    if (status === 'published') {
      updateData.publishedDate = new Date();
    }

    const updated = await req.prisma.generatedPost.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.json({ message: 'Post updated', post: transformPost(updated) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// PATCH /api/posts/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['draft', 'review', 'approved', 'scheduled', 'published'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const post = await req.prisma.generatedPost.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const updateData = { status };
    if (status === 'published') updateData.publishedDate = new Date();

    const updated = await req.prisma.generatedPost.update({
      where: { id: req.params.id },
      data: updateData
    });

    res.json({ message: 'Post status updated', post: transformPost(updated) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update post status' });
  }
});

// DELETE /api/posts/:id
router.delete('/:id', async (req, res) => {
  try {
    const post = await req.prisma.generatedPost.findFirst({
      where: { id: req.params.id, client: { userId: req.user.id } }
    });

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    await req.prisma.generatedPost.delete({ where: { id: req.params.id } });
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

export default router;
