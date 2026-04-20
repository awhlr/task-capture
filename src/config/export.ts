/**
 * Export instructions shown to technicians after downloading a report.
 * Edit this file to update the recipient or instructions without touching
 * any other part of the codebase.
 */

export const exportConfig = {
  // Who receives the exported JSON file
  recipientName: 'Austin',
  recipientEmail: 'austin@svtfuel.aero',

  // Subject line format — {taskName} is replaced with the actual task name at runtime
  subjectFormat: 'SVT-TC-{taskName}',

  // Step-by-step instructions shown in the pop-up after export
  instructions: [
    'Attach the downloaded JSON file to a new email',
    'Send it to Austin at austin@svtfuel.aero',
    'Use the subject format shown below — replace the task name portion with your actual task name',
    'Keep a copy of the file for your own records',
  ],
}
