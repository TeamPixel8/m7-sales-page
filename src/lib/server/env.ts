/**
 * Server-only settings, read at request time. Never import this from a
 * component or a client script: these values must not reach the browser.
 * See .env.example for the full list.
 */
import { getSecret } from 'astro:env/server';

export function env(key: string): string | undefined {
  const value = getSecret(key) ?? (typeof process !== 'undefined' ? process.env[key] : undefined);
  return value?.trim() || undefined;
}

export function envList(key: string): string[] {
  return (env(key) || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}
