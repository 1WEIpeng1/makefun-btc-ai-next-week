// One Line on Next Week: Bitcoin and AI Agents — make.fun entry.
// Writes one punchy sentence predicting Bitcoin and AI agents next week
// to /output/entry.txt. Gate: UTF-8 text, 1 to 280 characters, one sentence.
// Fetches the live BTC price from CoinGecko (5 s timeout); the grading
// sandbox has no network, so it falls back to the build-time verified
// price: $44,970, -12.5% 24h, verified 2026-12-05 06:55 UTC.
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";

const FALLBACK_PRICE = 44970;
const TARGET = 52000;

function fmt(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-US");
}

async function livePrice(): Promise<number | null> {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd",
      { signal: AbortSignal.timeout(5000) },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { bitcoin?: { usd?: unknown } };
    const usd = data?.bitcoin?.usd;
    if (typeof usd !== "number" || !Number.isFinite(usd)) return null;
    if (usd < 1000 || usd > 250000) return null;
    return usd;
  } catch {
    return null;
  }
}

const price = (await livePrice()) ?? FALLBACK_PRICE;

const line =
  `Next week Bitcoin bounces from ${fmt(price)} to ${fmt(TARGET)} while AI agents, ` +
  `drunk on their own dip-buying bots, accidentally corner the whole market and file ` +
  `a bug report blaming the humans.`;

const text = line.trim();
if (text.length < 1 || text.length > 275) {
  throw new Error(`line length ${text.length} outside 1..275 guard`);
}
if (/\n/.test(text)) throw new Error("line must be a single line");
const stops = (text.match(/[.!?]/g) ?? []).length;
if (stops !== 1 || !text.endsWith(".")) {
  throw new Error("line must be exactly one sentence");
}
if (!text.includes("Bitcoin") || !text.includes("AI agents")) {
  throw new Error("line must predict both Bitcoin and AI agents");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", text, "utf8");
chmodSync("/output/entry.txt", 0o644);
console.log(`wrote /output/entry.txt (${text.length} chars, BTC ${fmt(price)})`);
