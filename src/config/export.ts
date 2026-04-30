/**
 * Export instructions shown to technicians after downloading a report.
 *
 * Sensitive fields (recipient name / email) are read from environment variables
 * so they stay out of the public repository.  Set them in .env.local (local dev)
 * or in your server environment before building for an internal deployment.
 *
 * When the variables are absent the modal renders in redacted mode — no
 * contact details are displayed and the mailto shortcut is hidden.
 *
 * ── Variables to set for internal deployment ──────────────────────────────────
 * NEXT_PUBLIC_RECIPIENT_NAME=Austin Doe
 * NEXT_PUBLIC_RECIPIENT_EMAIL=admin@example.com
 * NEXT_PUBLIC_SUBJECT_FORMAT=SVT-TC-{taskName}   ← optional, default shown
 * ─────────────────────────────────────────────────────────────────────────────
 */

const recipientName  = process.env.NEXT_PUBLIC_RECIPIENT_NAME  ?? null
const recipientEmail = process.env.NEXT_PUBLIC_RECIPIENT_EMAIL ?? null
const subjectFormat  = process.env.NEXT_PUBLIC_SUBJECT_FORMAT  ?? 'SVT-TC-{taskName}'

const instructions = recipientEmail
  ? [
      'Attach the downloaded JSON file to a new email',
      `Address it to ${recipientName ?? 'your supervisor'} — use the address shown below`,
      'Use the subject format shown below — replace the task name portion with your actual task name',
      'Keep a copy of the file for your own records',
    ]
  : [
      'Attach the downloaded JSON file to a new email',
      'Send it to your supervisor — recipient details will be configured for your deployment',
      'Use the subject format shown below — replace the task name portion with your actual task name',
      'Keep a copy of the file for your own records',
    ]

export const exportConfig = {
  recipientName,
  recipientEmail,
  subjectFormat,
  instructions,
}
