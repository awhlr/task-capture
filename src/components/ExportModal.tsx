'use client'

import { useState } from 'react'
import { exportConfig } from '@/config/export'

interface Props {
  fileName: string
  taskName: string
  onClose: () => void
}

export default function ExportModal({ fileName, taskName, onClose }: Props) {
  const { recipientName, recipientEmail, subjectFormat, instructions } = exportConfig
  const [copied, setCopied] = useState(false)

  // Build the subject line — replace {taskName} placeholder with the actual task name
  const subject = subjectFormat.replace('{taskName}', taskName || 'Task Name')

  // Whether recipient contact details have been configured for this deployment
  const hasRecipient = Boolean(recipientEmail)

  function handleCopy() {
    navigator.clipboard.writeText(subject)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleMailto() {
    window.location.href = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=Please find the task report attached.`
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6">
      <div className="bg-surface rounded-xl shadow-xl max-w-md w-full overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-dim px-8 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-white text-[1.25rem]">
                check_circle
              </span>
            </div>
            <div>
              <h2 className="font-headline font-bold text-white text-[1.125rem] leading-tight">
                Report exported
              </h2>
              <p className="text-white/70 text-xs font-label mt-0.5 truncate max-w-[260px]">
                {fileName}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 py-6">
          <p className="text-on-surface-variant text-sm font-body mb-5">
            Your report has been saved to your downloads folder. Follow these steps to deliver it
            {hasRecipient ? (
              <>
                {' '}to{' '}
                <span className="font-semibold text-on-surface">{recipientName}</span>
              </>
            ) : (
              ' to your supervisor'
            )}:
          </p>

          {/* Instruction steps */}
          <ol className="space-y-3 mb-6">
            {instructions.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-primary/10 text-primary font-label font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-on-surface text-sm font-body leading-relaxed">
                  {step}
                </span>
              </li>
            ))}
          </ol>

          {/* Subject line chip */}
          <div className="bg-surface-container-low rounded-lg px-4 py-3 mb-4">
            <p className="text-xs font-label text-on-surface-variant uppercase tracking-widest mb-2">
              Email subject
            </p>
            <div className="flex items-center justify-between gap-3">
              <span className="font-label text-sm font-semibold text-primary truncate">
                {subject}
              </span>
              <button
                className="shrink-0 flex items-center gap-1 text-xs font-label text-outline hover:text-primary transition-colors"
                onClick={handleCopy}
              >
                <span className="material-symbols-outlined text-[1.0rem]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {/* Recipient chip — only shown when contact details are configured */}
          {hasRecipient ? (
            <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-4 py-3 mb-6">
              <span className="material-symbols-outlined text-primary text-[1.125rem]">mail</span>
              <div className="min-w-0">
                <p className="text-xs font-label text-on-surface-variant uppercase tracking-widest mb-0.5">
                  Send to
                </p>
                <p className="text-on-surface text-sm font-body font-medium truncate">
                  {recipientName} —{' '}
                  <span className="text-primary">{recipientEmail}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-surface-container-low rounded-lg px-4 py-3 mb-6">
              <span className="material-symbols-outlined text-outline text-[1.125rem]">mail_lock</span>
              <div className="min-w-0">
                <p className="text-xs font-label text-on-surface-variant uppercase tracking-widest mb-0.5">
                  Send to
                </p>
                <p className="text-on-surface-variant text-sm font-body italic">
                  Recipient not configured — contact your administrator
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {hasRecipient && (
              <button
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-lg px-4 py-2.5 font-body font-medium text-sm hover:opacity-90 transition-opacity"
                onClick={handleMailto}
              >
                <span className="material-symbols-outlined text-[1.0rem]">open_in_new</span>
                Open Email Client
              </button>
            )}
            <button
              className={`flex-1 bg-secondary-container text-on-secondary-container rounded-lg px-4 py-2.5 font-body font-medium text-sm hover:bg-secondary-dim hover:text-white transition-colors`}
              onClick={onClose}
            >
              Got it
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
