'use client'

import { useRef, useState } from 'react'
import type { Reference } from '@/types'
import {
  validateDocInput,
  DOCUMENT_TYPES,
  DEPARTMENTS,
  DOC_PREFIX,
  type Suggestion,
  type ValidationState,
} from '@/config/documents'

// ── Suggestion chip ────────────────────────────────────────────────────────────

function SuggestionChip({
  code,
  label,
  onClick,
}: {
  code: string
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container border border-outline-variant/30 text-xs font-label hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-colors"
    >
      <span className="font-semibold text-on-surface">{code}</span>
      <span className="text-on-surface-variant/80">{label}</span>
    </button>
  )
}

// ── Reference chip (added tags) ────────────────────────────────────────────────

function ReferenceChip({
  reference,
  onRemove,
}: {
  reference: Reference
  onRemove: (id: string) => void
}) {
  const icon = reference.type === 'sharepoint' ? 'link' : 'description'
  return (
    <div className="inline-flex items-center space-x-2 bg-surface-container-lowest px-4 py-2 rounded-full border-[1.5px] border-outline-variant/30 group">
      <span className="material-symbols-outlined text-[1.125rem] text-primary">{icon}</span>
      {reference.type === 'sharepoint' ? (
        <a
          href={reference.value}
          target="_blank"
          rel="noopener noreferrer"
          className="font-label text-[0.8rem] text-on-surface hover:text-primary transition-colors max-w-[240px] truncate"
          title={reference.value}
        >
          {new URL(reference.value).pathname.split('/').filter(Boolean).pop() || reference.value}
        </a>
      ) : (
        <span className="font-label text-[0.8rem] text-on-surface">{reference.value}</span>
      )}
      <button
        className="text-outline hover:text-on-surface ml-1 transition-colors"
        onClick={() => onRemove(reference.id)}
        title="Remove reference"
      >
        <span className="material-symbols-outlined text-[1.0rem]">close</span>
      </button>
    </div>
  )
}

// ── Inline feedback ────────────────────────────────────────────────────────────

function InlineFeedback({
  validation,
  onSuggestionClick,
}: {
  validation: ValidationState
  onSuggestionClick: (code: string, segment: 'type' | 'department') => void
}) {
  if (validation.status === 'empty') {
    return (
      <p className="text-on-surface-variant text-[0.75rem] font-label">
        Format:{' '}
        <span className="text-primary font-medium">
          {DOC_PREFIX}-TYPE-DEPT-000_Document_Name
        </span>
        {' '}or a SharePoint URL · Press Enter or click Add
      </p>
    )
  }

  if (validation.status === 'doc-valid') {
    return (
      <p className="flex items-center gap-1.5 text-[0.75rem] font-label text-on-surface-variant">
        <span className="material-symbols-outlined text-[1.0rem] text-primary">check_circle</span>
        <span className="text-primary font-semibold">{validation.typeLabel}</span>
        <span className="text-outline">·</span>
        <span>{validation.deptLabel}</span>
        <span className="text-outline">·</span>
        <span>#{validation.number}</span>
        {validation.name && (
          <>
            <span className="text-outline">·</span>
            <span className="italic">{validation.name.replace(/_/g, ' ')}</span>
          </>
        )}
      </p>
    )
  }

  if (validation.status === 'url-valid') {
    return (
      <p className="flex items-center gap-1.5 text-[0.75rem] font-label text-on-surface-variant">
        <span className="material-symbols-outlined text-[1.0rem] text-primary">check_circle</span>
        Valid SharePoint URL
      </p>
    )
  }

  if (validation.status === 'url-invalid') {
    return (
      <p className="flex items-center gap-1 text-error text-[0.75rem] font-body">
        <span className="material-symbols-outlined text-[1.0rem]">error</span>
        {validation.message}
      </p>
    )
  }

  if (validation.status === 'doc-error') {
    return (
      <div className="space-y-2">
        <p className="flex items-center gap-1 text-error text-[0.75rem] font-body">
          <span className="material-symbols-outlined text-[1.0rem]">error</span>
          {validation.message}
        </p>
        {validation.suggestions && validation.suggestions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {validation.suggestions.map((s) => (
              <SuggestionChip
                key={s.code}
                code={s.code}
                label={s.label}
                onClick={() =>
                  onSuggestionClick(
                    s.code,
                    validation.segment === 'type' ? 'type' : 'department'
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  if (validation.status === 'doc-incomplete') {
    return (
      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-on-surface-variant text-[0.75rem] font-label">
          <span className="material-symbols-outlined text-[1.0rem] text-outline">info</span>
          {validation.hint}
        </p>
        {validation.suggestions && validation.suggestions.length > 0 && validation.segment && (
          <div className="flex flex-wrap gap-1.5">
            {validation.suggestions.map((s) => (
              <SuggestionChip
                key={s.code}
                code={s.code}
                label={s.label}
                onClick={() => onSuggestionClick(s.code, validation.segment!)}
              />
            ))}
          </div>
        )}
      </div>
    )
  }

  return null
}

// ── Main component ─────────────────────────────────────────────────────────────

interface Props {
  references: Reference[]
  onAdd: (ref: Reference) => void
  onRemove: (id: string) => void
}

export default function ReferencesSection({ references, onAdd, onRemove }: Props) {
  const [input, setInput] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Derived live validation — recomputed on every render, no state needed
  const validation: ValidationState = validateDocInput(input)

  function handleAdd() {
    const trimmed = input.trim()
    if (!trimmed) return

    if (validation.status !== 'doc-valid' && validation.status !== 'url-valid') {
      // Trigger submit-time error nudge (the inline feedback already shows the issue)
      setSubmitError('Fix the format issues above before adding.')
      return
    }

    const isDuplicate = references.some((r) => r.value === trimmed)
    if (isDuplicate) {
      setSubmitError('This reference has already been added.')
      return
    }

    onAdd({
      id: `${Date.now()}-${Math.random()}`,
      value: trimmed,
      type: validation.status === 'url-valid' ? 'sharepoint' : 'document',
    })
    setInput('')
    setSubmitError(null)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleAdd()
    if (e.key === 'Escape') {
      setInput('')
      setSubmitError(null)
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value)
    if (submitError) setSubmitError(null)
  }

  /**
   * Click-to-complete: replaces the type or department segment with the
   * chosen suggestion code and moves the cursor back to the input.
   */
  function handleSuggestionClick(code: string, segment: 'type' | 'department') {
    const parts = input.split('-')
    let next = ''
    if (segment === 'type') {
      next = `${DOC_PREFIX}-${code}-`
    } else {
      const type = parts[1] ?? ''
      next = `${DOC_PREFIX}-${type}-${code}-`
    }
    setInput(next)
    setSubmitError(null)
    // Restore focus so the user can keep typing
    setTimeout(() => {
      inputRef.current?.focus()
      const len = next.length
      inputRef.current?.setSelectionRange(len, len)
    }, 0)
  }

  const isValid = validation.status === 'doc-valid' || validation.status === 'url-valid'

  return (
    <div>
      <h3 className="font-headline text-[1.0rem] font-bold text-on-surface mb-6">
        Document References
      </h3>

      <div className="max-w-2xl">
        {/* Input row */}
        <div className="relative group mb-2">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-outline text-[1.25rem]">link</span>
          </div>
          <input
            ref={inputRef}
            className="ds-input w-full bg-surface-container-highest border-none rounded p-4 pl-12 pr-24 text-[1.0rem] text-on-surface focus:bg-primary-container transition-colors"
            placeholder={`SharePoint URL or ${DOC_PREFIX}-SOP-ENG-001_Document_Name`}
            type="text"
            value={input}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          {/* Left accent bar on focus */}
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary opacity-0 group-focus-within:opacity-100 transition-opacity rounded-l" />
          {/* Valid indicator */}
          {isValid && (
            <span className="absolute right-16 top-1/2 -translate-y-1/2 material-symbols-outlined text-primary text-[1.125rem]">
              check_circle
            </span>
          )}
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded px-3 py-1 text-sm font-label font-medium hover:opacity-90 transition-opacity"
            onClick={handleAdd}
          >
            Add
          </button>
        </div>

        {/* Dynamic inline feedback */}
        <div className="mb-4 min-h-[1.5rem]">
          {submitError ? (
            <p className="flex items-center gap-1 text-error text-[0.75rem] font-body">
              <span className="material-symbols-outlined text-[1.0rem]">error</span>
              {submitError}
            </p>
          ) : (
            <InlineFeedback
              validation={validation}
              onSuggestionClick={handleSuggestionClick}
            />
          )}
        </div>
      </div>

      {/* Added references */}
      {references.length > 0 && (
        <div className="flex flex-wrap gap-3 mt-2">
          {references.map((ref) => (
            <ReferenceChip key={ref.id} reference={ref} onRemove={onRemove} />
          ))}
        </div>
      )}
    </div>
  )
}
