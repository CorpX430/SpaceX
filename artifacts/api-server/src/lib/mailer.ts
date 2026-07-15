import { Resend } from "resend";
import { logger } from "./logger";

const APP_URL =
  process.env.APP_URL ?? "https://spacexiripolive.markport1.replit.app";

let resend: Resend | null = null;

function getClient(): Resend {
  if (!resend) {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");
    resend = new Resend(key);
  }
  return resend;
}

/** Verify the Resend API key is present on startup. */
export async function verifySmtp(): Promise<void> {
  try {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");
    // Light ping — list domains (fast, read-only)
    const client = getClient();
    const { error } = await client.domains.list();
    if (error) throw new Error(error.message);
    logger.info("Resend API key verified — email delivery is active");
  } catch (err) {
    logger.error({ err }, "Resend verification failed — approval emails will not send");
  }
}

export async function sendApprovalEmail(email: string, name?: string): Promise<void> {
  const from = process.env.SMTP_FROM ?? "SPCX Market <onboarding@resend.dev>";
  const greeting = name ? `Hello, ${name}` : "Hello";
  const signinUrl = `${APP_URL}/signin`;
  const domain = APP_URL.replace("https://", "");

  const client = getClient();

  const { error } = await client.emails.send({
    from,
    to: email,
    subject: "SPCX Market – Investor Access Approved",
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Access Approved – SPCX Market</title>
      </head>
      <body style="margin:0;padding:0;background-color:#000;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#000;min-height:100vh;">
          <tr>
            <td align="center" style="padding:60px 20px;">
              <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

                <!-- Logo / Brand -->
                <tr>
                  <td align="center" style="padding-bottom:40px;">
                    <p style="color:#fff;font-size:22px;font-weight:700;letter-spacing:6px;margin:0;text-transform:uppercase;">SPCX MARKET</p>
                    <p style="color:#f97316;font-size:11px;letter-spacing:4px;margin:8px 0 0 0;">NOW TRADING · SPCX</p>
                  </td>
                </tr>

                <tr><td style="padding-bottom:40px;"><hr style="border:none;border-top:1px solid #222;margin:0;"></td></tr>

                <!-- Headline -->
                <tr>
                  <td align="center" style="padding-bottom:16px;">
                    <h1 style="color:#fff;font-size:32px;font-weight:800;letter-spacing:4px;margin:0;text-transform:uppercase;">ACCESS APPROVED</h1>
                  </td>
                </tr>

                <!-- Greeting -->
                <tr>
                  <td align="center" style="padding-bottom:8px;">
                    <p style="color:#ccc;font-size:16px;margin:0;">${greeting} 👋</p>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td align="center" style="padding-bottom:40px;">
                    <p style="color:#aaa;font-size:15px;line-height:1.8;margin:0;max-width:480px;">
                      Your investor access request for <strong style="color:#fff;">${email}</strong> has been approved.
                      You can now sign in to your SPCX Market brokerage account and access live market data,
                      portfolio management, and investor resources.
                    </p>
                  </td>
                </tr>

                <!-- CTA Button -->
                <tr>
                  <td align="center" style="padding-bottom:48px;">
                    <a href="${signinUrl}" style="display:inline-block;background:transparent;border:1px solid #f97316;color:#f97316;font-size:12px;font-weight:700;letter-spacing:3px;padding:14px 36px;text-decoration:none;text-transform:uppercase;">
                      SIGN IN NOW →
                    </a>
                  </td>
                </tr>

                <!-- What's Next -->
                <tr>
                  <td style="padding-bottom:40px;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background:#111;border:1px solid #222;">
                      <tr>
                        <td style="padding:24px;">
                          <p style="color:#f97316;font-size:10px;letter-spacing:3px;text-transform:uppercase;margin:0 0 12px 0;">WHAT'S NEXT</p>
                          <p style="color:#ccc;font-size:13px;line-height:1.8;margin:0;">
                            ① Sign in with your email at <a href="${signinUrl}" style="color:#f97316;text-decoration:none;">${domain}/signin</a><br>
                            ② Add a passkey for fast, secure access in Settings<br>
                            ③ View live SPCX market data on your dashboard<br>
                            ④ Deposit funds to start investing
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <tr><td style="padding-bottom:32px;"><hr style="border:none;border-top:1px solid #222;margin:0;"></td></tr>

                <!-- Footer -->
                <tr>
                  <td align="center">
                    <p style="color:#555;font-size:11px;letter-spacing:1px;margin:0 0 8px 0;">© 2026 SPCX Market, Inc. All Rights Reserved.</p>
                    <p style="color:#555;font-size:11px;margin:0;">
                      <a href="mailto:ir@spcxipo.live" style="color:#f97316;text-decoration:none;">ir@spcxipo.live</a>
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  });

  if (error) {
    logger.error({ error, email }, "Failed to send approval email via Resend");
    throw new Error(error.message);
  }

  logger.info({ email }, "Approval email sent successfully via Resend");
}
