'use client'

import type { TaskData } from '@/types'

export interface DraftEntry {
  draftId: string
  savedAt: string
  label: string
  data: TaskData
}

const STORAGE_KEY = 'svt-task-drafts'

export function loadAllDrafts(): DraftEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as DraftEntry[]
  } catch {
    return []
  }
}

export function saveDraft(entry: Omit<DraftEntry, 'draftId' | 'savedAt'>): DraftEntry {
  const drafts = loadAllDrafts()
  const newEntry: DraftEntry = {
    ...entry,
    draftId: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    savedAt: new Date().toISOString(),
  }
  // Keep latest 20 drafts
  const updated = [newEntry, ...drafts].slice(0, 20)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return newEntry
}

export function deleteDraft(draftId: string) {
  const drafts = loadAllDrafts().filter((d) => d.draftId !== draftId)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts))
}

/* ---- UI ---- */

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

interface Props {
  open: boolean
  drafts: DraftEntry[]
  onClose: () => void
  onLoad: (draft: DraftEntry) => void
  onDelete: (draftId: string) => void
}

export default function DraftsDrawer({ open, drafts, onClose, onLoad, onDelete }: Props) {
  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-30 bg-black/30 transition-opacity duration-200 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        className={`fixed top-0 right-0 z-40 h-full w-full max-w-sm bg-surface shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-outline-variant/20 shrink-0">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[1.25rem]">
              folder_open
            </span>
            <h2 className="font-headline text-[1.125rem] font-semibold text-on-surface">
              Saved Drafts
            </h2>
          </div>
          <button
            className="text-outline hover:text-on-surface p-2 rounded-full hover:bg-surface-container-high transition-colors"
            onClick={onClose}
          >
            <span className="material-symbols-outlined text-[1.25rem]">close</span>
          </button>
        </div>

        {/* Draft list */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {drafts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full pb-16 text-center">
              <span className="material-symbols-outlined text-[3rem] text-outline mb-3">
                inventory_2
              </span>
              <p className="text-on-surface-variant text-sm font-body">
                No drafts saved yet.
                <br />
                Use <span className="font-semibold text-on-surface">Save Draft</span> to capture
                your work in progress.
              </p>
            </div>
          ) : (
            drafts.map((draft) => (
              <div
                key={draft.draftId}
                className="bg-surface-container-low rounded-xl p-4 hover:bg-surface-container transition-colors group"
              >
                {/* Task name + label */}
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="font-headline font-semibold text-on-surface text-sm leading-tight truncate">
                    {draft.data.taskName || (
                      <span className="text-outline italic">Untitled task</span>
                    )}
                  </p>
                  <span className="font-label text-[0.65rem] uppercase tracking-widest text-outline shrink-0">
                    {draft.data.steps.length} step{draft.data.steps.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Technician + date */}
                <p className="text-on-surface-variant text-xs font-body mb-1 truncate">
                  {draft.data.technicianName || 'No technician'} · {draft.data.date || '—'}
                </p>

                {/* Saved timestamp */}
                <p className="text-outline text-[0.7rem] font-label mb-3">
                  Saved {formatDate(draft.savedAt)}
                </p>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    className="flex-1 flex items-center justify-center gap-1.5 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-lg px-3 py-2 text-sm font-label font-medium hover:opacity-90 transition-opacity"
                    onClick={() => onLoad(draft)}
                  >
                    <span className="material-symbols-outlined text-[1.0rem]">upload_file</span>
                    Load
                  </button>
                  <button
                    className="p-2 text-outline hover:text-error rounded-lg hover:bg-error-container/10 transition-colors"
                    title="Delete draft"
                    onClick={() => onDelete(draft.draftId)}
                  >
                    <span className="material-symbols-outlined text-[1.125rem]">delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer count */}
        {drafts.length > 0 && (
          <div className="px-6 py-3 border-t border-outline-variant/20 shrink-0">
            <p className="text-outline text-xs font-label text-center">
              {drafts.length} of 20 draft slots used
            </p>
          </div>
        )}
      </aside>
    </>
  )
}
