import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { transformReport, transformClient, toJson } from '../utils/json.js';

const router = Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { clientId } = req.query;
    const where = { userId: req.user.id };
    if (clientId) where.clientId = clientId;

    const reports = await req.prisma.report.findMany({
      where,
      include: { client: { select: { businessName: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ reports: reports.map(transformReport) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const report = await req.prisma.report.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { client: true }
    });
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ report: transformReport(report) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { clientId, title, type, period } = req.body;
    const clientRaw = await req.prisma.client.findFirst({ where: { id: clientId, userId: req.user.id } });
    if (!clientRaw) return res.status(404).json({ error: 'Client not found' });
    const client = transformClient(clientRaw);

    // Generate mock analytics data for demo
    const engagementData = {
      totalPosts: Math.floor(Math.random() * 30) + 20,
      totalLikes: Math.floor(Math.random() * 5000) + 2000,
      totalComments: Math.floor(Math.random() * 500) + 100,
      totalShares: Math.floor(Math.random() * 200) + 50,
      avgEngagementRate: (Math.random() * 5 + 2).toFixed(2) + '%',
      topPerformingPost: 'Educational carousel on industry tips',
      weeklyData: Array.from({ length: 4 }, (_, i) => ({
        week: i + 1,
        likes: Math.floor(Math.random() * 1500) + 500,
        comments: Math.floor(Math.random() * 150) + 30,
        shares: Math.floor(Math.random() * 60) + 10,
        reach: Math.floor(Math.random() * 10000) + 3000
      }))
    };

    const growthData = {
      followersStart: Math.floor(Math.random() * 5000) + 1000,
      followersEnd: Math.floor(Math.random() * 6000) + 2000,
      growthRate: (Math.random() * 15 + 3).toFixed(2) + '%',
      dailyData: Array.from({ length: 30 }, (_, i) => ({
        day: i + 1,
        followers: Math.floor(Math.random() * 100) + 50,
        reach: Math.floor(Math.random() * 2000) + 500,
        impressions: Math.floor(Math.random() * 5000) + 1000
      }))
    };

    const contentData = {
      byType: { reels: 35, carousels: 25, stories: 20, posts: 15, videos: 5 },
      byPlatform: { instagram: 40, linkedin: 25, tiktok: 20, youtube: 15 },
      topHashtags: ['#marketing', '#growth', '#business', '#social', '#content']
    };

    const aiInsights = {
      summary: `Strong month for ${client.businessName}. Engagement up with educational content performing best.`,
      recommendations: [
        'Increase carousel content - 2x higher engagement',
        'Post between 10-11 AM for maximum reach',
        'Incorporate more storytelling in captions',
        'Leverage trending audio on Reels',
        'Engage with comments within first hour'
      ],
      trends: ['Video content growing 40% faster', 'Community engagement is key metric']
    };

    const report = await req.prisma.report.create({
      data: {
        clientId, userId: req.user.id,
        title: title || `${type || 'Monthly'} Report - ${client.businessName}`,
        type: type || 'monthly', period: period || new Date().toISOString().slice(0, 7),
        engagementData: toJson(engagementData),
        growthData: toJson(growthData),
        contentData: toJson(contentData),
        aiInsights: toJson(aiInsights)
      }
    });
    res.status(201).json({ report: transformReport(report) });
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const r = await req.prisma.report.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!r) return res.status(404).json({ error: 'Not found' });
    await req.prisma.report.delete({ where: { id: req.params.id } });
    res.json({ message: 'Report deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

export default router;
