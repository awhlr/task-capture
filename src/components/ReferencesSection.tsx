'use client'

import { useState } from 'react'
import type { Reference } from '@/types'

// SVT Document ID: e.g. SVT-SOP-QC-001
const DOCUMENT_ID_REGEX = /^[A-Z]{2,10}-[A-Z]{2,10}-[A-Z]{2,10}-\d{3,6}$/

// SharePoint URLs
const SHAREPOINT_REGEX = /^https?:\/\/[a-zA-Z0-9-]+\.sharepoint\.com\/.+/

function classifyReference(value: string): Reference['type'] | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (DOCUMENT_ID_REGEX.test(trimmed)) return 'document'
  if (SHAREPOINT_REGEX.test(trimmed)) return 'sharepoint'
  return null
}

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

interface Props {
  references: Reference[]
  onAdd: (ref: Reference) => void
  onRemove: (id: string) => void
}

export default function ReferencesSection({ references, onAdd, onRemove }: Props) {
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleAdd() {
    const trimmed = input.trim()
    if (!trimmed) return

    const type = classifyReference(trimmed)
    if (!type) {
      setError(
        'Invalid format. Use a Document ID (e.g. SVT-SOP-QC-001) or a SharePoint URL (https://….sharepoint.com/…).'
      )
      return
    }

    const isDuplicate = references.some((r) => r.value === trimmed)
    if (isDuplicate) {
      setError('This reference has already been added.')
      return
    }

    onAdd({
      id: `${Date.now()}-${Math.random()}`,
      value: trimmed,
      type,
    })
    setInput('')
    setError(null)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleAdd()
    if (e.key === 'Escape') {
      setInput('')
      setError(null)
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value)
    if (error) setError(null)
  }

  return (
    <div>
      <h3 className="font-headline text-[1.0rem] font-bold text-on-surface mb-6">
        Document References
      </h3>

      <div className="relative group max-w-2xl mb-2">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <span className="material-symbols-outlined text-outline text-[1.25rem]">link</span>
        </div>
        <input
          className="ds-input w-full bg-surface-container-highest border-none rounded p-4 pl-12 pr-24 text-[1.0rem] text-on-surface focus:bg-primary-container transition-colors"
          placeholder="Paste SharePoint link or Document ID (e.g. SVT-SOP-QC-001)…"
          type="text"
          value={input}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary opacity-0 group-focus-within:opacity-100 transition-opacity rounded-l" />
        <button
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded px-3 py-1 text-sm font-label font-medium hover:opacity-90 transition-opacity"
          onClick={handleAdd}
        >
          Add
        </button>
      </div>

      {error && (
        <p className="text-error text-[0.75rem] font-body mb-3 flex items-center gap-1">
          <span className="material-symbols-outlined text-[1.0rem]">error</span>
          {error}
        </p>
      )}

      <p className="text-on-surface-variant text-[0.75rem] font-label mb-4">
        Accepted: Document IDs like <span className="text-primary font-medium">SVT-SOP-QC-001</span>
        {' '}or SharePoint URLs like{' '}
        <span className="text-primary font-medium">https://org.sharepoint.com/…</span>
        {' '}· Press Enter or click Add
      </p>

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
