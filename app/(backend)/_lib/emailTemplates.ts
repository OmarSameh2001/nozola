import "server-only";
import { appUrl } from "./email";

function layout(content: string, preheader = ""): string {
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f6f7f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#222;">
<span style="display:none;opacity:0;height:0;max-height:0;overflow:hidden;">${preheader}</span>
<div style="max-width:560px;margin:40px auto;background:#fff;border-radius:12px;padding:32px;">
${content}
<hr style="margin:32px 0;border:none;border-top:1px solid #eee;">
<p style="font-size:12px;color:#888;">Nozola — find entertainment near you.</p>
</div></body></html>`;
}

function button(label: string, href: string): string {
  return `<p style="margin:24px 0;"><a href="${href}" style="display:inline-block;background:#111;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">${label}</a></p>`;
}

function escape(str: string): string {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c] as string);
}

export const EmailTemplates = {
  verify(name: string, token: string) {
    const link = appUrl(`/verify-email?token=${encodeURIComponent(token)}`);
    return {
      subject: "Verify your email",
      html: layout(
        `<h2>Welcome, ${escape(name)}</h2>
         <p>Click the button below to verify your email. Link expires in 24 hours.</p>
         ${button("Verify email", link)}
         <p style="font-size:13px;color:#666;">Or copy this URL: <br>${link}</p>`,
        "Verify your email to finish signing up"
      ),
    };
  },

  resetPassword(name: string, token: string) {
    const link = appUrl(`/reset-password?token=${encodeURIComponent(token)}`);
    return {
      subject: "Reset your password",
      html: layout(
        `<h2>Hi ${escape(name)}</h2>
         <p>We got a request to reset your password. If it wasn't you, ignore this email.</p>
         <p>Link expires in 1 hour.</p>
         ${button("Reset password", link)}`,
        "Password reset request"
      ),
    };
  },

  placeApproved(name: string, placeName: string) {
    return {
      subject: `"${placeName}" is now live`,
      html: layout(
        `<h2>Approved</h2>
         <p>Hi ${escape(name)} — your place <strong>${escape(placeName)}</strong> has been approved and is now visible to users.</p>
         ${button("Open dashboard", appUrl("/user"))}`
      ),
    };
  },

  placeRejected(name: string, placeName: string, reason?: string) {
    return {
      subject: `"${placeName}" was not approved`,
      html: layout(
        `<h2>Rejected</h2>
         <p>Hi ${escape(name)} — your place <strong>${escape(placeName)}</strong> was not approved.</p>
         ${reason ? `<p><strong>Reason:</strong> ${escape(reason)}</p>` : ""}
         <p>You can edit the listing and resubmit it for review.</p>`
      ),
    };
  },

  placeBanned(name: string, placeName: string, reason?: string) {
    return {
      subject: `"${placeName}" was removed`,
      html: layout(
        `<h2>Your place was banned</h2>
         <p>Hi ${escape(name)} — your place <strong>${escape(placeName)}</strong> has been banned and is no longer visible.</p>
         ${reason ? `<p><strong>Reason:</strong> ${escape(reason)}</p>` : ""}
         <p>Contact support if you believe this is a mistake.</p>`
      ),
    };
  },

  placeUnbanned(name: string, placeName: string) {
    return {
      subject: `"${placeName}" is live again`,
      html: layout(
        `<h2>Restored</h2>
         <p>Hi ${escape(name)} — your place <strong>${escape(placeName)}</strong> has been restored and is live again.</p>`
      ),
    };
  },

  userBanned(name: string, reason?: string) {
    return {
      subject: "Your account has been suspended",
      html: layout(
        `<h2>Account suspended</h2>
         <p>Hi ${escape(name)} — your account has been suspended.</p>
         ${reason ? `<p><strong>Reason:</strong> ${escape(reason)}</p>` : ""}
         <p>Contact support if you want to appeal.</p>`
      ),
    };
  },

  userUnbanned(name: string) {
    return {
      subject: "Your account is active again",
      html: layout(
        `<h2>Welcome back, ${escape(name)}</h2>
         <p>Your account has been restored. You can log in again.</p>`
      ),
    };
  },
};
