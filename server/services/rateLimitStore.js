/**
 * Persistent Rate Limit Store for Vercel Serverless Chatbot Route.
 * Priority:
 *   1. Upstash Redis REST API (if UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set)
 *   2. Firestore Admin (`chatbotRateLimits` collection, if Firebase Admin is initialized)
 *   3. In-memory fallback (local dev / single warm instance; logs one warning in production)
 */

const memoryWindowCounts = new Map(); // key -> { bucket, count }
const memoryDailyCounts = new Map(); // key -> { date, count }
const memoryGlobalDaily = { date: '', count: 0 };
let warnedMemoryFallback = false;

function getUtcDateKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10);
}

function getWindowBucket(now, windowMs) {
  return Math.floor(now / windowMs);
}

setInterval(() => {
  const now = Date.now();
  const today = getUtcDateKey(now);
  for (const [k, entry] of memoryDailyCounts.entries()) {
    if (entry.date !== today) memoryDailyCounts.delete(k);
  }
  const maxStaleBucket = getWindowBucket(now, 10 * 60 * 1000) - 2;
  for (const [k, entry] of memoryWindowCounts.entries()) {
    if (entry.bucket < maxStaleBucket) memoryWindowCounts.delete(k);
  }
}, 10 * 60 * 1000).unref();

async function upstashCommand(url, token, args) {
  const baseUrl = url.replace(/\/+$/, '');
  const res = await fetch(`${baseUrl}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args)
  });
  if (!res.ok) {
    throw new Error(`Upstash REST error HTTP ${res.status}`);
  }
  return res.json();
}

async function checkUpstashLimit({ rateKey, windowMs, windowMax, dailyUserMax, globalDailyMax }) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const now = Date.now();
  const today = getUtcDateKey(now);
  const bucket = getWindowBucket(now, windowMs);
  const windowTtlSec = Math.ceil(windowMs / 1000) + 60;
  const dayTtlSec = 26 * 3600;

  const winKey = `ar:chat:w:${bucket}:${rateKey}`;
  const dayKey = `ar:chat:d:${today}:${rateKey}`;
  const globalKey = `ar:chat:g:${today}`;

  const results = await upstashCommand(url, token, [
    ['INCR', globalKey],
    ['EXPIRE', globalKey, String(dayTtlSec), 'NX'],
    ['INCR', dayKey],
    ['EXPIRE', dayKey, String(dayTtlSec), 'NX'],
    ['INCR', winKey],
    ['EXPIRE', winKey, String(windowTtlSec), 'NX']
  ]);

  const globalCount = Number(results?.[0]?.result || 0);
  const userDailyCount = Number(results?.[2]?.result || 0);
  const windowCount = Number(results?.[4]?.result || 0);

  if (globalCount > globalDailyMax) {
    return { allowed: false, code: 'GLOBAL_DAILY_LIMIT', store: 'upstash' };
  }
  if (userDailyCount > dailyUserMax) {
    return { allowed: false, code: 'USER_DAILY_LIMIT', store: 'upstash' };
  }
  if (windowCount > windowMax) {
    return { allowed: false, code: 'WINDOW_RATE_LIMIT', store: 'upstash' };
  }
  return { allowed: true, store: 'upstash' };
}

async function checkFirestoreLimit({ rateKey, windowMs, windowMax, dailyUserMax, globalDailyMax }) {
  const { getApps } = await import('firebase-admin/app');
  if (getApps().length === 0) return null;

  const { getFirestore, FieldValue } = await import('firebase-admin/firestore');
  const db = getFirestore();
  const now = Date.now();
  const today = getUtcDateKey(now);
  const bucket = getWindowBucket(now, windowMs);
  const safeId = Buffer.from(rateKey).toString('base64url').slice(0, 120);

  const globalRef = db.collection('chatbotRateLimits').doc(`global_${today}`);
  const dayRef = db.collection('chatbotRateLimits').doc(`day_${today}_${safeId}`);
  const winRef = db.collection('chatbotRateLimits').doc(`win_${bucket}_${safeId}`);

  return db.runTransaction(async (tx) => {
    const [globalSnap, daySnap, winSnap] = await Promise.all([
      tx.get(globalRef),
      tx.get(dayRef),
      tx.get(winRef)
    ]);

    const globalCount = Number(globalSnap.data()?.count || 0);
    const userDailyCount = Number(daySnap.data()?.count || 0);
    const windowCount = Number(winSnap.data()?.count || 0);

    if (globalCount >= globalDailyMax) {
      return { allowed: false, code: 'GLOBAL_DAILY_LIMIT', store: 'firestore' };
    }
    if (userDailyCount >= dailyUserMax) {
      return { allowed: false, code: 'USER_DAILY_LIMIT', store: 'firestore' };
    }
    if (windowCount >= windowMax) {
      return { allowed: false, code: 'WINDOW_RATE_LIMIT', store: 'firestore' };
    }

    const updatedAt = FieldValue.serverTimestamp();
    tx.set(globalRef, { count: globalCount + 1, date: today, updatedAt }, { merge: true });
    tx.set(dayRef, { count: userDailyCount + 1, date: today, updatedAt }, { merge: true });
    tx.set(winRef, { count: windowCount + 1, bucket, updatedAt }, { merge: true });

    return { allowed: true, store: 'firestore' };
  });
}

function checkMemoryLimit({ rateKey, windowMs, windowMax, dailyUserMax, globalDailyMax }) {
  if (!warnedMemoryFallback && (process.env.VERCEL || process.env.NODE_ENV === 'production')) {
    warnedMemoryFallback = true;
    console.warn(
      '[Chatbot RateLimit] Using in-memory fallback. Configure UPSTASH_REDIS_REST_URL/TOKEN or FIREBASE_SERVICE_ACCOUNT for strict cross-instance persistence.'
    );
  }

  const now = Date.now();
  const today = getUtcDateKey(now);
  const bucket = getWindowBucket(now, windowMs);

  if (memoryGlobalDaily.date !== today) {
    memoryGlobalDaily.date = today;
    memoryGlobalDaily.count = 0;
  }
  if (memoryGlobalDaily.count >= globalDailyMax) {
    return { allowed: false, code: 'GLOBAL_DAILY_LIMIT', store: 'memory' };
  }

  const dayEntry = memoryDailyCounts.get(rateKey);
  if (!dayEntry || dayEntry.date !== today) {
    memoryDailyCounts.set(rateKey, { date: today, count: 0 });
  }
  const currentDay = memoryDailyCounts.get(rateKey);
  if (currentDay.count >= dailyUserMax) {
    return { allowed: false, code: 'USER_DAILY_LIMIT', store: 'memory' };
  }

  const winKey = `${bucket}:${rateKey}`;
  const winEntry = memoryWindowCounts.get(winKey);
  const currentWin = winEntry && winEntry.bucket === bucket ? winEntry.count : 0;
  if (currentWin >= windowMax) {
    return { allowed: false, code: 'WINDOW_RATE_LIMIT', store: 'memory' };
  }

  memoryGlobalDaily.count += 1;
  currentDay.count += 1;
  memoryWindowCounts.set(winKey, { bucket, count: currentWin + 1 });

  return { allowed: true, store: 'memory' };
}

export async function checkAndConsumeChatbotLimit(params) {
  const hasUpstash =
    Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
    Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);

  if (hasUpstash) {
    try {
      return await checkUpstashLimit(params);
    } catch (err) {
      console.warn('[Chatbot RateLimit] Upstash unavailable, falling back:', err.message);
    }
  }

  try {
    const fsResult = await checkFirestoreLimit(params);
    if (fsResult) return fsResult;
  } catch (err) {
    console.warn('[Chatbot RateLimit] Firestore unavailable, falling back:', err.message);
  }

  return checkMemoryLimit(params);
}
