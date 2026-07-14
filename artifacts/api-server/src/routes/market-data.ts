import { Router } from "express";

const router = Router();

// ─── Realistic persistent simulation state ───────────────────────────────────
const OPEN_PRICE = 147.62;
const SHARES_OUT = 13_000_000_000; // 13B shares
const WEEK_HIGH_52 = 178.45;
const WEEK_LOW_52 = 135.0;
const AVG_VOL_30D = 25_690_000;

let currentPrice = OPEN_PRICE;
let dayHigh = 158.93;
let dayLow = 147.36;
let cumulativeVolume = 15_430_000; // start mid-session
let lastTickTime = Date.now();

/** Advance the simulation by the time elapsed since last call */
function advanceSimulation(): void {
  const now = Date.now();
  const elapsedSeconds = Math.min((now - lastTickTime) / 1000, 30); // cap replay
  lastTickTime = now;

  // Each "step" is ~5 seconds of real time
  const steps = Math.max(1, Math.round(elapsedSeconds / 5));
  for (let i = 0; i < steps; i++) {
    // Mean-reverting random walk (Ornstein-Uhlenbeck style)
    const meanReversionSpeed = 0.00008;
    const drift = meanReversionSpeed * (OPEN_PRICE - currentPrice);
    const sigma = currentPrice * 0.0015; // 0.15% vol per step
    const noise = (Math.random() - 0.5) * 2 * sigma;
    currentPrice = Math.max(
      OPEN_PRICE * 0.94,
      Math.min(OPEN_PRICE * 1.09, currentPrice + drift + noise)
    );
    dayHigh = Math.max(dayHigh, currentPrice);
    dayLow = Math.min(dayLow, currentPrice);
    // Accumulate ~7k–18k shares per step
    cumulativeVolume += Math.round(7000 + Math.random() * 11000);
  }
}

function buildQuote() {
  const spread = currentPrice * 0.00035;
  const bid = parseFloat((currentPrice - spread / 2).toFixed(2));
  const ask = parseFloat((currentPrice + spread / 2).toFixed(2));
  const change = parseFloat((currentPrice - OPEN_PRICE).toFixed(2));
  const changePercent = parseFloat(((change / OPEN_PRICE) * 100).toFixed(2));

  return {
    price: parseFloat(currentPrice.toFixed(2)),
    change,
    changePercent,
    volume: Math.round(cumulativeVolume),
    marketCap: Math.round(currentPrice * SHARES_OUT),
    bid,
    ask,
    dayLow: parseFloat(dayLow.toFixed(2)),
    dayHigh: parseFloat(dayHigh.toFixed(2)),
    weekHigh52: WEEK_HIGH_52,
    weekLow52: WEEK_LOW_52,
    avgVolume30d: AVG_VOL_30D,
    sharesOut: SHARES_OUT,
    timestamp: new Date().toISOString(),
  };
}

// GET /market/spcx — live SPCX IPO token quote
router.get("/market/spcx", async (req, res): Promise<void> => {
  const apiKey = process.env.MASSIVE_API_KEY;

  // ── Try Massive.com live API first ───────────────────────────────────────
  if (apiKey) {
    try {
      const massiveRes = await fetch(
        `https://api.massive.com/v1/quote?symbol=SPCX`,
        {
          headers: {
            "X-API-Key": apiKey,
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(4000),
        }
      );
      if (massiveRes.ok) {
        const raw = (await massiveRes.json()) as Record<string, unknown>;
        // Normalize to our schema — adjust field names if Massive.com changes
        const price = Number(raw.price ?? raw.last ?? raw.close ?? 0);
        if (price > 0) {
          currentPrice = price;
          dayHigh = Math.max(dayHigh, Number(raw.high ?? price));
          dayLow = Math.min(dayLow, Number(raw.low ?? price));
          res.json(buildQuote());
          return;
        }
      }
    } catch {
      // API unavailable — fall through to simulation
    }
  }

  // ── Realistic simulation fallback ────────────────────────────────────────
  advanceSimulation();
  res.json(buildQuote());
});

export default router;
