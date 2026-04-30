'use client'

import { useEffect, useState } from 'react'
import MetadataSection from '@/components/MetadataSection'
import StepsSection from '@/components/StepsSection'
import ReferencesSection from '@/components/ReferencesSection'
import ExportModal from '@/components/ExportModal'
import DraftsDrawer, {
  type DraftEntry,
  deleteDraft,
  loadAllDrafts,
  saveDraft,
} from '@/components/DraftsDrawer'
import type { Step, Reference } from '@/types'

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function todayISO() {
  return new Date().toISOString().split('T')[0]
}

export default function TaskCapturePage() {
  const [taskName, setTaskName] = useState('')
  const [technicianName, setTechnicianName] = useState('')
  const [date, setDate] = useState(todayISO)
  const [steps, setSteps] = useState<Step[]>([])
  const [references, setReferences] = useState<Reference[]>([])

  const [drafts, setDrafts] = useState<DraftEntry[]>([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [confirmLoad, setConfirmLoad] = useState<DraftEntry | null>(null)

  const [exportedFileName, setExportedFileName] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null)

  useEffect(() => {
    setDrafts(loadAllDrafts())
  }, [])

  function showToast(message: string, type: 'success' | 'info' = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const hasUnsavedContent =
    taskName.trim() || technicianName.trim() || steps.length > 0 || references.length > 0

  /* ── Metadata ── */
  function handleMetaChange(field: 'taskName' | 'technicianName' | 'date', value: string) {
    if (field === 'taskName') setTaskName(value)
    else if (field === 'technicianName') setTechnicianName(value)
    else setDate(value)
  }

  /* ── Steps ── */
  function handleAddStep() {
    setSteps((prev) => [
      ...prev,
      { id: generateId(), description: '', image: null, imageName: null },
    ])
  }

  function handleUpdateStep(id: string, field: 'description', value: string) {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)))
  }

  function handleDeleteStep(id: string) {
    setSteps((prev) => prev.filter((s) => s.id !== id))
  }

  function handleImageUpload(id: string, dataUrl: string, name: string) {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, image: dataUrl, imageName: name } : s))
    )
  }

  function handleImageRemove(id: string) {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, image: null, imageName: null } : s))
    )
  }

  /* ── References ── */
  function handleAddReference(ref: Reference) {
    setReferences((prev) => [...prev, ref])
  }

  function handleRemoveReference(id: string) {
    setReferences((prev) => prev.filter((r) => r.id !== id))
  }

  /* ── Drafts ── */
  function handleSaveDraft() {
    const label = taskName.trim() || 'Untitled task'
    saveDraft({ label, data: { taskName, technicianName, date, steps, references } })
    setDrafts(loadAllDrafts())
    showToast(`Draft "${label}" saved.`, 'info')
  }

  function handleOpenDrafts() {
    setDrafts(loadAllDrafts())
    setDrawerOpen(true)
  }

  function handleRequestLoad(draft: DraftEntry) {
    if (hasUnsavedContent) {
      setConfirmLoad(draft)
    } else {
      applyDraft(draft)
    }
  }

  function applyDraft(draft: DraftEntry) {
    const { data } = draft
    setTaskName(data.taskName)
    setTechnicianName(data.technicianName)
    setDate(data.date)
    setSteps(data.steps)
    setReferences(data.references)
    setDrawerOpen(false)
    setConfirmLoad(null)
    showToast(`Loaded "${draft.data.taskName || 'Untitled task'}"`)
  }

  function handleDeleteDraft(draftId: string) {
    deleteDraft(draftId)
    setDrafts(loadAllDrafts())
  }

  /* ── Export ── */
  function handleExport() {
    if (!taskName.trim() || !technicianName.trim()) {
      showToast('Please fill in Task Name and Technician Name before exporting.', 'info')
      return
    }

    const payload = { taskName, technicianName, date, steps, references }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const fileName = `task-${taskName.replace(/\s+/g, '-').toLowerCase()}-${date}.json`

    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
    URL.revokeObjectURL(url)

    // Show the instructions modal after the file downloads
    setExportedFileName(fileName)
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="bg-surface sticky top-0 z-20 flex justify-between items-center px-6 py-4 border-b border-outline-variant/20 shrink-0">
        <span className="text-lg font-bold tracking-tighter text-on-surface font-headline">
          {/* Company Name Redacted */}
        </span>
        <div className="flex items-center gap-3">
          <button
            className="relative flex items-center gap-1.5 text-on-surface-variant hover:text-primary text-sm font-label transition-colors px-3 py-1.5 rounded-lg hover:bg-surface-container-high"
            onClick={handleOpenDrafts}
          >
            <span className="material-symbols-outlined text-[1.125rem]">folder_open</span>
            Saved Drafts
            {drafts.length > 0 && (
              <span className="ml-1 bg-primary text-on-primary text-[0.65rem] font-bold font-label rounded-full w-4 h-4 flex items-center justify-center leading-none">
                {drafts.length > 9 ? '9+' : drafts.length}
              </span>
            )}
          </button>
          <div className="flex items-center gap-2 text-on-surface-variant text-sm font-label">
            <span className="material-symbols-outlined text-[1.25rem] text-primary">
              engineering
            </span>
            Shop User
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 p-8 lg:p-12 bg-surface">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10">
            <h1 className="font-headline text-[3.5rem] font-bold tracking-[-0.02em] text-on-surface leading-none mb-2">
              Task Capture
            </h1>
            <p className="text-on-surface-variant text-[1.0rem]">
              Log execution steps and references for field verification.
            </p>
          </div>

          <div className="bg-surface-container-low rounded-xl p-8 lg:p-12 mb-8">
            <MetadataSection
              taskName={taskName}
              technicianName={technicianName}
              date={date}
              onChange={handleMetaChange}
            />
            <StepsSection
              steps={steps}
              onAdd={handleAddStep}
              onUpdate={handleUpdateStep}
              onDelete={handleDeleteStep}
              onImageUpload={handleImageUpload}
              onImageRemove={handleImageRemove}
            />
            <ReferencesSection
              references={references}
              onAdd={handleAddReference}
              onRemove={handleRemoveReference}
            />
          </div>

          {/* Footer actions */}
          <div className="flex justify-end space-x-4 pb-12">
            <button
              className="bg-secondary-container text-on-secondary-container rounded-lg px-8 py-3 font-body font-medium hover:bg-secondary-dim hover:text-white transition-colors"
              onClick={handleSaveDraft}
            >
              Save Draft
            </button>
            <button
              className="bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-lg px-8 py-3 font-body font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:opacity-90 transition-opacity flex items-center gap-2"
              onClick={handleExport}
            >
              <span className="material-symbols-outlined text-[1.0rem]">download</span>
              Export Report
            </button>
          </div>
        </div>
      </main>

      {/* Export instructions modal */}
      {exportedFileName && (
        <ExportModal
          fileName={exportedFileName}
          taskName={taskName}
          onClose={() => setExportedFileName(null)}
        />
      )}

      {/* Drafts drawer */}
      <DraftsDrawer
        open={drawerOpen}
        drafts={drafts}
        onClose={() => setDrawerOpen(false)}
        onLoad={handleRequestLoad}
        onDelete={handleDeleteDraft}
      />

      {/* Confirm overwrite dialog */}
      {confirmLoad && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40">
          <div className="bg-surface rounded-xl shadow-xl max-w-sm w-full p-8 flex flex-col gap-5">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-[1.5rem] shrink-0 mt-0.5">
                warning
              </span>
              <div>
                <h3 className="font-headline font-semibold text-on-surface mb-1">
                  Replace current form?
                </h3>
                <p className="text-on-surface-variant text-sm font-body">
                  Loading{' '}
                  <span className="font-semibold text-on-surface">
                    &ldquo;{confirmLoad.data.taskName || 'Untitled task'}&rdquo;
                  </span>{' '}
                  will overwrite your current unsaved content.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                className="px-5 py-2 rounded-lg bg-secondary-container text-on-secondary-container font-body text-sm hover:bg-secondary-dim hover:text-white transition-colors"
                onClick={() => setConfirmLoad(null)}
              >
                Cancel
              </button>
              <button
                className="px-5 py-2 rounded-lg bg-gradient-to-r from-primary to-primary-dim text-on-primary font-body text-sm hover:opacity-90 transition-opacity"
                onClick={() => applyDraft(confirmLoad)}
              >
                Load Draft
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full font-label text-sm shadow-sm flex items-center gap-2 ${
            toast.type === 'success'
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container-high text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[1.0rem]">
            {toast.type === 'success' ? 'check_circle' : 'info'}
          </span>
          {toast.message}
        </div>
      )}
    </div>
  )
}
