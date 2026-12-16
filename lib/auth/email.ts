import { GAME_NAME } from "../config";
import { isMagicLinkLoggedInDev } from "./config";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/** The address sign-in emails come from. Its domain must be verified in Resend. */
function getSender(): string {
  return process.env.EMAIL_FROM?.trim() || `${GAME_NAME} <login@gramzi.app>`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Emails a one-time sign-in link through Resend's HTTP API. Throws if it cannot be sent. */
export async function sendMagicLinkEmail(email: string, url: string): Promise<void> {
  if (isMagicLinkLoggedInDev()) {
    console.log(`\n[dev] Sign-in link for ${email}:\n${url}\n`);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not set.");

  const safeUrl = escapeHtml(url);
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: getSender(),
      to: [email],
      subject: `Your ${GAME_NAME} sign-in link`,
      text: `Sign in to ${GAME_NAME} with this link. It works once and expires in 5 minutes.\n\n${url}\n\nIf you didn't ask for this, you can ignore this email.`,
      html: `<p>Sign in to ${GAME_NAME} with this link. It works once and expires in 5 minutes.</p><p><a href="${safeUrl}">Sign in to ${GAME_NAME}</a></p><p>If you didn't ask for this, you can ignore this email.</p>`,
    }),
  });

  if (!response.ok) throw new Error(`Resend refused the email (${response.status}).`);
}
