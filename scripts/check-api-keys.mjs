/**
 * Pre-demo API key smoke test
 * Usage: node scripts/check-api-keys.mjs
 *
 * Reads keys from .env.local (or process.env) and makes a minimal real request
 * to each service to confirm the key is valid and has quota.
 */

import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

// ---------------------------------------------------------------------------
// Load .env.local manually (no dotenv dependency needed)
// ---------------------------------------------------------------------------
const __dir = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dir, "../.env.local");

try {
  const lines = readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    if (key && value && !process.env[key]) process.env[key] = value;
  }
} catch {
  console.warn("⚠️  Could not read .env.local — relying on existing process.env\n");
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const OK   = (name) => console.log(`  ✅  ${name}`);
const FAIL = (name, reason) => console.error(`  ❌  ${name}: ${reason}`);

async function checkOpenAI(key) {
  const name = "OPENAI_API_KEY";
  if (!key) return FAIL(name, "key not set");

  const res = await fetch("https://api.openai.com/v1/models", {
    headers: { Authorization: `Bearer ${key}` },
  });

  if (res.ok) return OK(name);
  const body = await res.json().catch(() => ({}));
  FAIL(name, `HTTP ${res.status} — ${body?.error?.message ?? res.statusText}`);
}

async function checkFirecrawl(key) {
  const name = "FIRECRAWL_API_KEY";
  if (!key) return FAIL(name, "key not set");

  // /scrape with a tiny, fast URL to confirm the key is accepted
  const res = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ url: "https://example.com", formats: ["markdown"] }),
  });

  if (res.ok) return OK(name);
  const body = await res.json().catch(() => ({}));
  FAIL(name, `HTTP ${res.status} — ${body?.error ?? body?.message ?? res.statusText}`);
}

async function checkGooglePlaces(key) {
  const name = "GOOGLE_PLACES_API_KEY";
  if (!key) return FAIL(name, "key not set");

  // Text Search (New) — free first call, confirms billing + Places API enabled
  const url = new URL("https://places.googleapis.com/v1/places:searchText");
  const res = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id",
    },
    body: JSON.stringify({ textQuery: "coffee Warsaw", maxResultCount: 1 }),
  });

  if (res.ok) return OK(name);
  const body = await res.json().catch(() => ({}));
  FAIL(name, `HTTP ${res.status} — ${body?.error?.message ?? res.statusText}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
console.log("\n🔑  Checking API keys...\n");

await Promise.all([
  checkOpenAI(process.env.OPENAI_API_KEY),
  checkFirecrawl(process.env.FIRECRAWL_API_KEY),
  checkGooglePlaces(process.env.GOOGLE_PLACES_API_KEY),
]);

console.log("\nDone.\n");
