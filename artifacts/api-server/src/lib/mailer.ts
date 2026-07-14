import nodemailer from "nodemailer";
import { logger } from "./logger";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT ?? 465),
  secure: Number(process.env.SMTP_PORT ?? 465) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendApprovalEmail(email: string): Promise<void> {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER;

  try {
    await transporter.sendMail({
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
                  
                  <!-- Logo area -->
                  <tr>
                    <td align="center" style="padding-bottom:40px;">
                      <p style="color:#fff;font-size:22px;font-weight:700;letter-spacing:6px;margin:0;text-transform:uppercase;">SPCX MARKET</p>
                      <p style="color:#f97316;font-size:11px;letter-spacing:4px;margin:8px 0 0 0;">NOW TRADING · SPCX</p>
                    </td>
                  </tr>

                  <!-- Divider -->
                  <tr>
                    <td style="padding-bottom:40px;">
                      <hr style="border:none;border-top:1px solid #222;margin:0;">
                    </td>
                  </tr>

                  <!-- Headline -->
                  <tr>
                    <td align="center" style="padding-bottom:24px;">
                      <h1 style="color:#fff;font-size:32px;font-weight:800;letter-spacing:4px;margin:0;text-transform:uppercase;">ACCESS APPROVED</h1>
                    </td>
                  </tr>

                  <!-- Body -->
                  <tr>
                    <td align="center" style="padding-bottom:40px;">
                      <p style="color:#aaa;font-size:15px;line-height:1.8;margin:0;max-width:480px;">
                        Your investor access request for <strong style="color:#fff;">${email}</strong> has been approved.
                        You can now sign in to your SPCX Market brokerage account.
                      </p>
                    </td>
                  </tr>

                  <!-- CTA Button -->
                  <tr>
                    <td align="center" style="padding-bottom:48px;">
                      <a href="https://spcxipo.live/signin" style="display:inline-block;background:transparent;border:1px solid #f97316;color:#f97316;font-size:12px;font-weight:700;letter-spacing:3px;padding:14px 36px;text-decoration:none;text-transform:uppercase;">
                        SIGN IN NOW →
                      </a>
                    </td>
                  </tr>

                  <!-- Divider -->
                  <tr>
                    <td style="padding-bottom:32px;">
                      <hr style="border:none;border-top:1px solid #222;margin:0;">
                    </td>
                  </tr>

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

    logger.info({ email }, "Approval email sent successfully");
  } catch (err) {
    logger.error({ err, email }, "Failed to send approval email");
    throw err;
  }
}
