import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { generateFullStrategy } from '../services/ai/workflows.js';
import { transformStrategy, transformClient, transformPillar, transformCalendar, transformPost, toJson, parseArray } from '../utils/json.js';

const router = Router();
router.use(authenticate);

// GET /api/strategies
router.get('/', async (req, res) => {
  try {
    const { clientId, type } = req.query;
    const where = { userId: req.user.id };
    if (clientId) where.clientId = clientId;
    if (type) where.type = type;

    const strategies = await req.prisma.strategy.findMany({
      where,
      include: { client: { select: { businessName: true } } },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ strategies: strategies.map(transformStrategy) });
  } catch (error) {
    console.error('Get strategies error:', error);
    res.status(500).json({ error: 'Failed to fetch strategies' });
  }
});

// GET /api/strategies/:id
router.get('/:id', async (req, res) => {
  try {
    const strategy = await req.prisma.strategy.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { client: true }
    });

    if (!strategy) {
      return res.status(404).json({ error: 'Strategy not found' });
    }

    res.json({ strategy: transformStrategy(strategy) });
  } catch (error) {
    console.error('Get strategy error:', error);
    res.status(500).json({ error: 'Failed to fetch strategy' });
  }
});

// POST /api/strategies/generate/:clientId
router.post('/generate/:clientId', async (req, res) => {
  try {
    const clientRaw = await req.prisma.client.findFirst({
      where: { id: req.params.clientId, userId: req.user.id }
    });

    if (!clientRaw) {
      return res.status(404).json({ error: 'Client not found' });
    }

    const client = transformClient(clientRaw);

    // Create a placeholder strategy with 'generating' status
    const placeholderStrategy = await req.prisma.strategy.create({
      data: {
        clientId: client.id,
        userId: req.user.id,
        type: 'full_strategy',
        title: `Full Strategy - ${client.businessName}`,
        data: toJson({}),
        status: 'generating'
      }
    });

    // Send immediate response
    res.status(202).json({
      message: 'Strategy generation started',
      strategyId: placeholderStrategy.id
    });

    // Run generation in background
    (async () => {
      try {
        const results = await generateFullStrategy(client);

        // Save individual strategies
        const strategyTypes = [
          { key: 'marketResearch', type: 'market_research', title: 'Market Research' },
          { key: 'competitorAnalysis', type: 'competitor_analysis', title: 'Competitor Analysis' },
          { key: 'contentPillars', type: 'content_pillars', title: 'Content Pillars' },
          { key: 'trendDiscovery', type: 'trend_discovery', title: 'Trend Discovery' },
          { key: 'clientPitch', type: 'client_pitch', title: 'Client Pitch' }
        ];

        for (const st of strategyTypes) {
          if (results[st.key]) {
            await req.prisma.strategy.create({
              data: {
                clientId: client.id,
                userId: req.user.id,
                type: st.type,
                title: `${st.title} - ${client.businessName}`,
                data: toJson(results[st.key]),
                status: 'completed'
              }
            });
          }
        }

        // Save content pillars separately
        if (results.contentPillars?.pillars) {
          for (const pillar of results.contentPillars.pillars) {
            await req.prisma.contentPillar.create({
              data: {
                clientId: client.id,
                pillar: pillar.pillar,
                goal: pillar.goal,
                contentTypes: toJson(pillar.contentTypes || []),
                subPillars: toJson(pillar.subPillars || []),
                cta: pillar.cta || '',
                emotionalTriggers: toJson(pillar.emotionalTriggers || []),
                funnelStage: pillar.funnelStage || 'awareness'
              }
            });
          }
        }

        // Save content calendar
        if (results.contentCalendar) {
          const now = new Date();
          const calendar = await req.prisma.contentCalendar.create({
            data: {
              clientId: client.id,
              month: now.getMonth() + 1,
              year: now.getFullYear(),
              data: toJson(results.contentCalendar),
              status: 'draft'
            }
          });

          // Save individual posts
          if (results.contentCalendar.calendarItems) {
            for (const item of results.contentCalendar.calendarItems) {
              await req.prisma.generatedPost.create({
                data: {
                  clientId: client.id,
                  calendarId: calendar.id,
                  platform: item.platform || 'instagram',
                  contentType: item.contentType || 'post',
                  hook: item.hook || '',
                  caption: item.caption || '',
                  cta: item.cta || '',
                  hashtags: toJson(item.hashtags || []),
                  visualDirection: item.visualDirection || '',
                  day: item.day,
                  status: 'draft'
                }
              });
            }
          }
        }

        // Update placeholder strategy with full data
        await req.prisma.strategy.update({
          where: { id: placeholderStrategy.id },
          data: {
            data: toJson(results),
            status: 'completed'
          }
        });

        console.log(`✅ Full strategy saved for: ${client.businessName}`);
      } catch (error) {
        console.error('Strategy generation failed:', error);
        await req.prisma.strategy.update({
          where: { id: placeholderStrategy.id },
          data: { status: 'failed', data: toJson({ error: error.message }) }
        });
      }
    })();
  } catch (error) {
    console.error('Generate strategy error:', error);
    res.status(500).json({ error: 'Failed to start strategy generation' });
  }
});

// GET /api/strategies/status/:id
router.get('/status/:id', async (req, res) => {
  try {
    const strategy = await req.prisma.strategy.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      select: { id: true, status: true, type: true, title: true, updatedAt: true }
    });

    if (!strategy) {
      return res.status(404).json({ error: 'Strategy not found' });
    }

    res.json({ strategy });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check status' });
  }
});

// DELETE /api/strategies/:id
router.delete('/:id', async (req, res) => {
  try {
    const existing = await req.prisma.strategy.findFirst({
      where: { id: req.params.id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ error: 'Strategy not found' });
    }

    await req.prisma.strategy.delete({ where: { id: req.params.id } });
    res.json({ message: 'Strategy deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete strategy' });
  }
});

export default router;
