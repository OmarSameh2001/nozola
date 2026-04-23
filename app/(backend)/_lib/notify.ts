import "server-only";
import { sendEmail } from "./email";
import { EmailTemplates } from "./emailTemplates";

export type NotifyEvent =
  | 'email.verify'
  | 'email.reset-password'
  | 'place.approved'
  | 'place.rejected'
  | 'place.banned'
  | 'place.unbanned'
  | 'user.banned'
  | 'user.unbanned';

interface Recipient {
  id?: string;
  email?: string;
  name?: string;
}

function render(event: NotifyEvent, recipient: Recipient, payload: Record<string, unknown>) {
  const name = recipient.name || 'there';
  switch (event) {
    case 'email.verify':
      return EmailTemplates.verify(name, String(payload.token ?? ''));
    case 'email.reset-password':
      return EmailTemplates.resetPassword(name, String(payload.token ?? ''));
    case 'place.approved':
      return EmailTemplates.placeApproved(name, String(payload.placeName ?? ''));
    case 'place.rejected':
      return EmailTemplates.placeRejected(
        name,
        String(payload.placeName ?? ''),
        payload.reason as string | undefined
      );
    case 'place.banned':
      return EmailTemplates.placeBanned(
        name,
        String(payload.placeName ?? ''),
        payload.reason as string | undefined
      );
    case 'place.unbanned':
      return EmailTemplates.placeUnbanned(name, String(payload.placeName ?? ''));
    case 'user.banned':
      return EmailTemplates.userBanned(name, payload.reason as string | undefined);
    case 'user.unbanned':
      return EmailTemplates.userUnbanned(name);
  }
}

export async function notify(
  recipient: Recipient,
  event: NotifyEvent,
  payload: Record<string, unknown> = {}
) {
  if (!recipient.email) {
    console.warn(`[notify] no email for ${event} — skipping. recipient:`, recipient);
    return;
  }

  const tpl = render(event, recipient, payload);
  await sendEmail({ to: recipient.email, subject: tpl.subject, html: tpl.html });
}
