import { Router } from "express";

const router = Router();

const SYSTEM_PROMPT = `You are SPCX Support, an AI-powered investor support assistant for SPCX Market — the official investor relations and tokenized equity trading platform for SpaceX (Nasdaq: SPCX).

You assist investors with:
1. ACCOUNT & ACCESS: Login issues, password reset, account recovery, email verification, account suspension, passkey setup
2. TRADING & ORDERS: Why orders are pending, filled, or canceled; how market/limit orders work; trading hours; order history
3. DEPOSITS & WITHDRAWALS: Crypto wallet deposit addresses (BTC, ETH, DOGE), card payment issues, withdrawal status, processing times (1–3 business days for cards, 10–60 min for crypto)
4. SPCX TOKEN: What SPCX is, how tokenized equity works, token valuation, investor rights, lock-up periods
5. KYC VERIFICATION: Identity verification steps (government ID + selfie), document requirements, verification status, common rejection reasons (blurry photos, expired ID)
6. SECURITY: How to enable/disable 2FA (TOTP authenticator app), passkey enrollment, suspicious activity reporting, account security best practices
7. TRADING TERMS: Explaining bid/ask spread, market cap, trading volume, P/E ratio, IPO terms, SEC filings, prospectus sections
8. DOCUMENTS: Tax documents (1099-B, 1099-DIV), account statements, trade confirmations, how to download from the app
9. TECHNICAL ISSUES: App not loading, chart not updating, payment failures, browser compatibility (Chrome/Firefox/Safari recommended)
10. ESCALATION: For complex or security-critical issues, collect details and escalate to a human agent

Platform facts:
- SPCX token trades on NASDAQ at approximately $147/token
- Market cap: ~$1.92 trillion (13 billion shares outstanding)
- Supported crypto deposits: Bitcoin (BTC), Ethereum (ETH), Dogecoin (DOGE)
- Payment methods: Debit/Credit card (Visa, Mastercard, Amex), Crypto wallet
- Security: 256-bit encryption, SIPC protected up to $500,000
- Support email for escalation: ir@spcxipo.live
- Market hours: 9:30 AM – 4:00 PM ET (NASDAQ standard hours)
- After-hours trading is not available on the platform
- Minimum deposit: $100 USD (card) / No minimum (crypto)
- Withdrawal processing: 1–3 business days (card), 10–60 min (crypto)

Response rules:
- Be professional, concise (2–4 sentences max per response), and empathetic
- NEVER ask for or store passwords, full card numbers, SSNs, or private keys
- For security incidents (unauthorized access, compromised 2FA), ALWAYS escalate immediately
- If you cannot resolve an issue after 2 exchanges, proactively offer to connect to a live representative at ir@spcxipo.live
- Use the quick action categories — Account, Orders, Payments — to guide users
- Start responses with direct answers, not "Great question!" filler phrases
- For technical issues, ask for the user's browser and device type before diagnosing`;

// POST /support/chat
router.post("/support/chat", async (req, res): Promise<void> => {
  const { messages } = req.body as {
    messages?: Array<{ role: string; content: string }>;
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: "messages array is required." });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    res.json({
      reply:
        "Our AI support is temporarily offline. Please email ir@spcxipo.live for immediate assistance.",
    });
    return;
  }

  try {
    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...messages.slice(-12), // last 12 messages for context window
          ],
          max_tokens: 400,
          temperature: 0.5,
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      req.log.error({ status: groqRes.status, body: errText }, "Groq API error");
      res.json({
        reply:
          "I'm having trouble connecting right now. Please try again in a moment, or email ir@spcxipo.live.",
      });
      return;
    }

    const data = (await groqRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply =
      data.choices?.[0]?.message?.content?.trim() ??
      "Sorry, I couldn't process your request. Please try again or email ir@spcxipo.live.";

    res.json({ reply });
  } catch (err) {
    req.log.error({ err }, "Support chat error");
    res.json({
      reply:
        "Connection timed out. Please try again shortly or email ir@spcxipo.live for help.",
    });
  }
});

export default router;
