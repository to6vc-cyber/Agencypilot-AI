import dotenv from 'dotenv';
dotenv.config();

// NVIDIA API Configuration
const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const NVIDIA_MODEL = 'z-ai/glm-5.1';

// OpenRouter Fallback Configuration
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'openai/gpt-4.1-mini';

const DEFAULT_TEMPERATURE = 0.4;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Call NVIDIA AI API
 */
async function callNvidia(messages, options = {}) {
  const {
    temperature = DEFAULT_TEMPERATURE,
    maxTokens = 4096,
  } = options;

  const response = await fetch(NVIDIA_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.NVIDIA_API_KEY}`,
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages,
      temperature,
      max_tokens: maxTokens,
      top_p: 1,
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`NVIDIA API error (${response.status}): ${errorData.detail || errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response from NVIDIA AI model');
  }

  return {
    content,
    model: data.model || NVIDIA_MODEL,
    usage: data.usage
  };
}

/**
 * Call OpenRouter API (fallback)
 */
async function callOpenRouterDirect(messages, options = {}) {
  const {
    temperature = DEFAULT_TEMPERATURE,
    maxTokens = 4096,
  } = options;

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:5173',
      'X-Title': 'AgencyPilot AI'
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages,
      temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(`OpenRouter API error (${response.status}): ${errorData.error?.message || response.statusText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Empty response from OpenRouter AI model');
  }

  return {
    content,
    model: data.model,
    usage: data.usage
  };
}

/**
 * Call AI with NVIDIA as primary and OpenRouter as fallback, with retry logic
 */
export async function callOpenRouter(messages, options = {}) {
  const {
    retries = MAX_RETRIES,
  } = options;

  let lastError = null;

  // Try NVIDIA first (if key is configured)
  if (process.env.NVIDIA_API_KEY) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`🟢 NVIDIA AI call attempt ${attempt}/${retries}`);
        return await callNvidia(messages, options);
      } catch (error) {
        lastError = error;
        console.error(`NVIDIA AI attempt ${attempt}/${retries} failed:`, error.message);
        if (attempt < retries) {
          await sleep(RETRY_DELAY * attempt);
        }
      }
    }
    console.log('⚠️ NVIDIA API failed, falling back to OpenRouter...');
  }

  // Fallback to OpenRouter (if key is configured)
  if (process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY !== 'your-openrouter-api-key') {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`🔵 OpenRouter fallback attempt ${attempt}/2`);
        return await callOpenRouterDirect(messages, options);
      } catch (error) {
        lastError = error;
        console.error(`OpenRouter fallback attempt ${attempt}/2 failed:`, error.message);
        if (attempt < 2) {
          await sleep(RETRY_DELAY * attempt);
        }
      }
    }
  }

  throw new Error(`AI service failed after all retries: ${lastError?.message}`);
}

/**
 * Parse JSON from AI response with fallback extraction
 */
export function parseAIResponse(content) {
  try {
    return JSON.parse(content);
  } catch {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        // Continue to next strategy
      }
    }

    // Try to find JSON object in text
    const objectMatch = content.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      try {
        return JSON.parse(objectMatch[0]);
      } catch {
        // Continue
      }
    }

    throw new Error('Failed to parse AI response as JSON');
  }
}

/**
 * Generate AI content with structured output
 */
export async function generateAIContent(systemPrompt, userPrompt, options = {}) {
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ];

  const result = await callOpenRouter(messages, options);
  const parsed = parseAIResponse(result.content);

  return {
    data: parsed,
    model: result.model,
    usage: result.usage
  };
}

export default {
  callOpenRouter,
  parseAIResponse,
  generateAIContent
};

