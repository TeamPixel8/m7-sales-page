/**
 * Fires the lead conversion exactly once, and only when this page was reached
 * from a submission the server confirmed. A direct visit or reload fires nothing.
 */
import { readStore, writeStore } from './config';
import { track } from './tracking';

export const LEAD_KEY = 'm7_lead_v1';
const MAX_AGE_MS = 30 * 60 * 1000;

export function initThankYou(): void {
  const raw = readStore('session', LEAD_KEY);
  if (!raw) return;
  writeStore('session', LEAD_KEY, null);

  try {
    const lead = JSON.parse(raw) as { eventId?: string; duplicate?: boolean; at?: number };
    if (!lead.eventId || !lead.at || Date.now() - lead.at > MAX_AGE_MS) return;
    // A repeat of a lead we already have is not a new conversion.
    if (lead.duplicate) return;
    track('generate_lead', { form_id: 'year_end_health_check' }, lead.eventId);
  } catch {
    /* malformed marker: fire nothing */
  }
}
