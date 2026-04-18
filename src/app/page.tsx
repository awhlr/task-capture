'use client'

import { useState } from 'react'
import MetadataSection from '@/components/MetadataSection'
import StepsSection from '@/components/StepsSection'
import ReferencesSection from '@/components/ReferencesSection'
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
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null)

  function showToast(message: string, type: 'success' | 'info' = 'success') {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  /* ---- metadata ---- */
  function handleMetaChange(field: 'taskName' | 'technicianName' | 'date', value: string) {
    if (field === 'taskName') setTaskName(value)
    else if (field === 'technicianName') setTechnicianName(value)
    else setDate(value)
  }

  /* ---- steps ---- */
  function handleAddStep() {
    setSteps((prev) => [...prev, { id: generateId(), description: '', image: null, imageName: null }])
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
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, image: null, imageName: null } : s)))
  }

  /* ---- references ---- */
  function handleAddReference(ref: Reference) {
    setReferences((prev) => [...prev, ref])
  }

  function handleRemoveReference(id: string) {
    setReferences((prev) => prev.filter((r) => r.id !== id))
  }

  /* ---- actions ---- */
  function handleSaveDraft() {
    const draft = { taskName, technicianName, date, steps, references }
    localStorage.setItem('svt-task-draft', JSON.stringify(draft))
    showToast('Draft saved to local storage.', 'info')
  }

  function handleSubmit() {
    if (!taskName.trim() || !technicianName.trim()) {
      showToast('Please fill in Task Name and Technician Name before submitting.', 'info')
      return
    }
    const payload = { taskName, technicianName, date, steps, references }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `task-${taskName.replace(/\s+/g, '-').toLowerCase()}-${date}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Report exported as JSON.')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="bg-surface sticky top-0 z-20 flex justify-between items-center px-6 py-4 border-b border-outline-variant/20 shrink-0">
        <span className="text-lg font-bold tracking-tighter text-on-surface font-headline">
          Industrial Precision
        </span>
        <div className="flex items-center gap-2 text-on-surface-variant text-sm font-label">
          <span className="material-symbols-outlined text-[1.25rem] text-primary">engineering</span>
          SVT Task Capture
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 p-8 lg:p-12 bg-surface">
        <div className="max-w-5xl mx-auto">
          {/* Page title */}
          <div className="mb-10">
            <h1 className="font-headline text-[3.5rem] font-bold tracking-[-0.02em] text-on-surface leading-none mb-2">
              Task Capture
            </h1>
            <p className="text-on-surface-variant text-[1.0rem]">
              Log execution steps and references for field verification.
            </p>
          </div>

          {/* Main card */}
          <div className="bg-surface-container-low rounded-xl p-8 lg:p-12 mb-8">
            {/* Section 1 — Metadata */}
            <MetadataSection
              taskName={taskName}
              technicianName={technicianName}
              date={date}
              onChange={handleMetaChange}
            />

            {/* Section 2 — Steps */}
            <StepsSection
              steps={steps}
              onAdd={handleAddStep}
              onUpdate={handleUpdateStep}
              onDelete={handleDeleteStep}
              onImageUpload={handleImageUpload}
              onImageRemove={handleImageRemove}
            />

            {/* Section 3 — References */}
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
              className="bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-lg px-8 py-3 font-body font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:opacity-90 transition-opacity"
              onClick={handleSubmit}
            >
              Export Report
            </button>
          </div>
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full font-label text-sm shadow-sm transition-all flex items-center gap-2 ${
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
