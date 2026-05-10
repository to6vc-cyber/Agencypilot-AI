import { generateAIContent } from './openrouter.js';
import {
  MARKET_RESEARCH_PROMPT,
  COMPETITOR_ANALYSIS_PROMPT,
  CONTENT_PILLARS_PROMPT,
  TREND_DISCOVERY_PROMPT,
  CONTENT_CALENDAR_PROMPT,
  CAPTION_GENERATOR_PROMPT,
  CLIENT_PITCH_PROMPT
} from './prompts.js';

function buildClientContext(client) {
  return `
Business Name: ${client.businessName}
Business Type: ${client.businessType}
Target Audience: ${client.targetAudience}
Main Goal: ${client.mainGoal}
Brand Tone: ${client.brandTone}
Posting Frequency: ${client.postingFrequency}
Platforms: ${client.platforms?.join(', ') || 'Instagram, LinkedIn'}
Main Services: ${client.mainServices}
Competitors: ${client.competitors}
Website: ${client.website || 'N/A'}
Instagram: ${client.instagramHandle || 'N/A'}
  `.trim();
}

// Workflow 1: Market Research
export async function generateMarketResearch(client) {
  const context = buildClientContext(client);
  const userPrompt = `Conduct comprehensive market research for this business:\n\n${context}`;
  
  return generateAIContent(MARKET_RESEARCH_PROMPT, userPrompt, { maxTokens: 4096 });
}

// Workflow 2: Competitor Analysis
export async function generateCompetitorAnalysis(client) {
  const context = buildClientContext(client);
  const userPrompt = `Analyze the competitive landscape for this business:\n\n${context}\n\nFocus on the competitors: ${client.competitors}`;
  
  return generateAIContent(COMPETITOR_ANALYSIS_PROMPT, userPrompt, { maxTokens: 4096 });
}

// Workflow 3: Content Pillars
export async function generateContentPillars(client) {
  const context = buildClientContext(client);
  const userPrompt = `Create 5 content pillars with sub-pillars for this business:\n\n${context}`;
  
  return generateAIContent(CONTENT_PILLARS_PROMPT, userPrompt, { maxTokens: 4096 });
}

// Workflow 4: Trend Discovery
export async function generateTrendDiscovery(client) {
  const context = buildClientContext(client);
  const userPrompt = `Discover current trends and viral content opportunities for this business niche:\n\n${context}\n\nFocus on platforms: ${client.platforms?.join(', ') || 'Instagram, LinkedIn, TikTok, YouTube Shorts'}`;
  
  return generateAIContent(TREND_DISCOVERY_PROMPT, userPrompt, { maxTokens: 4096 });
}

// Workflow 5: Monthly Content Calendar
export async function generateContentCalendar(client, options = {}) {
  const context = buildClientContext(client);
  const { month, year } = options;
  const monthName = month ? new Date(2024, month - 1).toLocaleString('default', { month: 'long' }) : 'next month';
  
  const userPrompt = `Create a 30-day content calendar for ${monthName} ${year || new Date().getFullYear()} for this business:\n\n${context}\n\nPosting frequency: ${client.postingFrequency}\nPlatforms: ${client.platforms?.join(', ')}`;
  
  return generateAIContent(CONTENT_CALENDAR_PROMPT, userPrompt, { maxTokens: 8192 });
}

// Workflow 6: Caption Generator
export async function generateCaptions(client, options = {}) {
  const context = buildClientContext(client);
  const { topic, platform, contentType } = options;
  
  const userPrompt = `Generate captions for this business:\n\n${context}\n\nTopic: ${topic || 'general engagement'}\nPlatform: ${platform || 'Instagram'}\nContent Type: ${contentType || 'post'}\nBrand Tone: ${client.brandTone}`;
  
  return generateAIContent(CAPTION_GENERATOR_PROMPT, userPrompt, { maxTokens: 4096 });
}

// Workflow 7: Client Pitch Generator
export async function generateClientPitch(client, strategyData = {}) {
  const context = buildClientContext(client);
  const existingData = JSON.stringify(strategyData).slice(0, 2000);
  
  const userPrompt = `Generate a professional client pitch for this business:\n\n${context}\n\nExisting Strategy Data (summary):\n${existingData}`;
  
  return generateAIContent(CLIENT_PITCH_PROMPT, userPrompt, { maxTokens: 6144 });
}

// Full Strategy Generation (runs all workflows)
export async function generateFullStrategy(client) {
  console.log(`🚀 Starting full strategy generation for: ${client.businessName}`);
  
  const results = {};
  const workflows = [
    { key: 'marketResearch', fn: () => generateMarketResearch(client), label: 'Market Research' },
    { key: 'competitorAnalysis', fn: () => generateCompetitorAnalysis(client), label: 'Competitor Analysis' },
    { key: 'contentPillars', fn: () => generateContentPillars(client), label: 'Content Pillars' },
    { key: 'trendDiscovery', fn: () => generateTrendDiscovery(client), label: 'Trend Discovery' },
  ];

  // Run first 4 workflows in parallel
  const parallelResults = await Promise.allSettled(
    workflows.map(async (wf) => {
      console.log(`  📋 Running: ${wf.label}`);
      const result = await wf.fn();
      console.log(`  ✅ Completed: ${wf.label}`);
      return { key: wf.key, result };
    })
  );

  for (const r of parallelResults) {
    if (r.status === 'fulfilled') {
      results[r.value.key] = r.value.result.data;
    } else {
      console.error(`  ❌ Failed workflow:`, r.reason?.message);
      results[r.value?.key] = null;
    }
  }

  // Generate calendar (depends on context from above)
  try {
    console.log(`  📋 Running: Content Calendar`);
    const calendarResult = await generateContentCalendar(client, {
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear()
    });
    results.contentCalendar = calendarResult.data;
    console.log(`  ✅ Completed: Content Calendar`);
  } catch (error) {
    console.error(`  ❌ Calendar generation failed:`, error.message);
    results.contentCalendar = null;
  }

  // Generate client pitch with all gathered data
  try {
    console.log(`  📋 Running: Client Pitch`);
    const pitchResult = await generateClientPitch(client, results);
    results.clientPitch = pitchResult.data;
    console.log(`  ✅ Completed: Client Pitch`);
  } catch (error) {
    console.error(`  ❌ Pitch generation failed:`, error.message);
    results.clientPitch = null;
  }

  console.log(`✨ Full strategy generation complete for: ${client.businessName}`);
  return results;
}

export default {
  generateMarketResearch,
  generateCompetitorAnalysis,
  generateContentPillars,
  generateTrendDiscovery,
  generateContentCalendar,
  generateCaptions,
  generateClientPitch,
  generateFullStrategy
};
