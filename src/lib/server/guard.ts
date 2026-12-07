/**
 * Abuse and duplicate protection for the lead endpoint.
 *
 * The rate limit and duplicate memory live in this server instance's memory.
 * On serverless hosts each instance has its own copy, so treat them as a
 * first line of defence. Every lead also carries its submission id, so the
 * inbox or CRM can de-duplicate with certainty.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAX_ENTRIES = 5000;

const hits = new Map<string, number[]>();
const delivered = new Map<string, { id: string; at: number }>();

function prune<T>(map: Map<string, T>, isStale: (value: T) => boolean): void {
  if (map.size < MAX_ENTRIES) return;
  for (const [key, value] of map) if (isStale(value)) map.delete(key);
  // Still full: drop the oldest entries.
  for (const key of map.keys()) {
    if (map.size < MAX_ENTRIES) break;
    map.delete(key);
  }
}

/** True when this address has sent too many submissions recently. */
export function isRateLimited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  prune(hits, (list) => list.every((t) => now - t >= WINDOW_MS));
  return recent.length > MAX_PER_WINDOW;
}

/** The id of an identical lead already delivered in the last 10 minutes, if any. */
export function findDuplicate(keys: string[], now = Date.now()): string | undefined {
  for (const key of keys) {
    const entry = delivered.get(key);
    if (entry && now - entry.at < WINDOW_MS) return entry.id;
  }
  return undefined;
}

export function rememberDelivered(keys: string[], id: string, now = Date.now()): void {
  for (const key of keys) delivered.set(key, { id, at: now });
  prune(delivered, (entry) => now - entry.at >= WINDOW_MS);
}

/** Bots fill hidden fields and submit faster than a person can type. */
export function looksAutomated(input: { website?: unknown; renderedAt?: unknown }, now = Date.now()): boolean {
  if (typeof input.website === 'string' && input.website.trim() !== '') return true;
  if (typeof input.renderedAt === 'number' && isFinite(input.renderedAt)) {
    const elapsed = now - input.renderedAt;
    if (elapsed >= 0 && elapsed < 1200) return true;
  }
  return false;
}

// --- Receipts -------------------------------------------------------------------
// When the visitor's browser sends the lead itself (browserRelay in sinks.ts),
// the endpoint gives it a short-lived receipt for that lead. The browser hands
// the receipt back once the lead has gone, which proves the lead already passed
// every check here and lets the endpoint record it without checking again.
const RECEIPT_TTL_MS = 10 * 60 * 1000;
let instanceSecret: string | undefined;

/** With no secret shared between server instances, only the instance that issued a receipt can check it. */
function receiptKey(shared?: string): string {
  return shared || (instanceSecret ??= crypto.randomUUID() + crypto.randomUUID());
}

async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function issueReceipt(id: string, contact: string, sharedSecret?: string, now = Date.now()): Promise<string> {
  const expires = now + RECEIPT_TTL_MS;
  return `${expires}.${await sign(receiptKey(sharedSecret), `${id}|${contact}|${expires}`)}`;
}

export async function checkReceipt(receipt: unknown, id: string, contact: string, sharedSecret?: string, now = Date.now()): Promise<boolean> {
  if (typeof receipt !== 'string') return false;
  const [expires, signature = ''] = receipt.split('.');
  if (!/^\d{13}$/.test(expires) || Number(expires) < now) return false;
  const expected = await sign(receiptKey(sharedSecret), `${id}|${contact}|${expires}`);
  if (signature.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
  return difference === 0;
}

export async function sha256(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyTurnstile(secret: string, token: string, ip: string): Promise<boolean> {
  if (!token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(6000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
