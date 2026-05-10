import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { generateCaptions, generateClientPitch } from '../services/ai/workflows.js';
import { generateMarketResearch, generateCompetitorAnalysis, generateContentPillars, generateTrendDiscovery, generateContentCalendar } from '../services/ai/workflows.js';
import { transformClient, transformStrategy, toJson, parseJson } from '../utils/json.js';

const router = Router();
router.use(authenticate);

// Helper: get client and transform for AI workflows
async function getClient(req, clientId) {
  const raw = await req.prisma.client.findFirst({ where: { id: clientId, userId: req.user.id } });
  return raw ? transformClient(raw) : null;
}

// POST /api/ai/captions
router.post('/captions', async (req, res) => {
  try {
    const { clientId, topic, platform, contentType } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const result = await generateCaptions(client, { topic, platform, contentType });
    res.json({ data: result.data, model: result.model });
  } catch (error) {
    console.error('Caption gen error:', error);
    res.status(500).json({ error: 'Failed to generate captions' });
  }
});

// POST /api/ai/market-research
router.post('/market-research', async (req, res) => {
  try {
    const { clientId } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const result = await generateMarketResearch(client);
    await req.prisma.strategy.create({
      data: { clientId, userId: req.user.id, type: 'market_research', title: `Market Research - ${client.businessName}`, data: toJson(result.data) }
    });
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate market research' });
  }
});

// POST /api/ai/competitor-analysis
router.post('/competitor-analysis', async (req, res) => {
  try {
    const { clientId } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const result = await generateCompetitorAnalysis(client);
    await req.prisma.strategy.create({
      data: { clientId, userId: req.user.id, type: 'competitor_analysis', title: `Competitor Analysis - ${client.businessName}`, data: toJson(result.data) }
    });
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate competitor analysis' });
  }
});

// POST /api/ai/content-pillars
router.post('/content-pillars', async (req, res) => {
  try {
    const { clientId } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const result = await generateContentPillars(client);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate content pillars' });
  }
});

// POST /api/ai/trends
router.post('/trends', async (req, res) => {
  try {
    const { clientId } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const result = await generateTrendDiscovery(client);
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate trends' });
  }
});

// POST /api/ai/calendar
router.post('/calendar', async (req, res) => {
  try {
    const { clientId, month, year } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const result = await generateContentCalendar(client, { month, year });
    res.json({ data: result.data });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate calendar' });
  }
});

// POST /api/ai/pitch
router.post('/pitch', async (req, res) => {
  try {
    const { clientId } = req.body;
    const client = await getClient(req, clientId);
    if (!client) return res.status(404).json({ error: 'Client not found' });

    // Fetch any existing strategies for richer context
    const strategies = await req.prisma.strategy.findMany({
      where: { clientId, userId: req.user.id, status: 'completed' },
      take: 3,
      orderBy: { createdAt: 'desc' }
    });

    const strategyData = strategies.reduce((acc, s) => {
      acc[s.type] = parseJson(s.data, {});
      return acc;
    }, {});

    const result = await generateClientPitch(client, strategyData);

    // Save as a strategy
    await req.prisma.strategy.create({
      data: {
        clientId,
        userId: req.user.id,
        type: 'client_pitch',
        title: `Client Pitch - ${client.businessName}`,
        data: toJson(result.data),
        status: 'completed'
      }
    });

    res.json({ data: result.data });
  } catch (error) {
    console.error('Pitch gen error:', error);
    res.status(500).json({ error: 'Failed to generate pitch' });
  }
});

export default router;
