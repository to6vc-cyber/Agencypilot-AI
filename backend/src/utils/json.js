/**
 * SQLite JSON helpers
 * Since SQLite stores arrays and objects as JSON strings,
 * these helpers handle serialization/deserialization transparently.
 */

// Parse a JSON string field, returning fallback if invalid
export function parseJson(value, fallback = null) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value; // already parsed
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

// Stringify a value for storage
export function toJson(value) {
  if (typeof value === 'string') return value;
  return JSON.stringify(value);
}

// Parse array field (stored as JSON string in SQLite)
export function parseArray(value) {
  return parseJson(value, []);
}

// Transform a client record from DB to API format
export function transformClient(client) {
  if (!client) return client;
  return {
    ...client,
    platforms: parseArray(client.platforms),
  };
}

// Transform a strategy record
export function transformStrategy(strategy) {
  if (!strategy) return strategy;
  return {
    ...strategy,
    data: parseJson(strategy.data, {}),
    client: strategy.client ? transformClient(strategy.client) : undefined,
  };
}

// Transform a generated post record
export function transformPost(post) {
  if (!post) return post;
  return {
    ...post,
    hashtags: parseArray(post.hashtags),
  };
}

// Transform a content calendar record
export function transformCalendar(cal) {
  if (!cal) return cal;
  return {
    ...cal,
    data: parseJson(cal.data, []),
    client: cal.client ? transformClient(cal.client) : undefined,
  };
}

// Transform a deliverable record
export function transformDeliverable(d) {
  if (!d) return d;
  return {
    ...d,
    data: parseJson(d.data, null),
    client: d.client ? transformClient(d.client) : undefined,
  };
}

// Transform a content pillar record
export function transformPillar(p) {
  if (!p) return p;
  return {
    ...p,
    contentTypes: parseArray(p.contentTypes),
    subPillars: parseArray(p.subPillars),
    emotionalTriggers: parseArray(p.emotionalTriggers),
  };
}

// Transform a report record
export function transformReport(r) {
  if (!r) return r;
  return {
    ...r,
    engagementData: parseJson(r.engagementData, {}),
    growthData: parseJson(r.growthData, {}),
    contentData: parseJson(r.contentData, {}),
    aiInsights: parseJson(r.aiInsights, {}),
    client: r.client ? transformClient(r.client) : undefined,
  };
}
