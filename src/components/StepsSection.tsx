'use client'

import { useRef, useState } from 'react'
import type { Step } from '@/types'

interface Props {
  steps: Step[]
  onAdd: () => void
  onUpdate: (id: string, field: 'description', value: string) => void
  onDelete: (id: string) => void
  onImageUpload: (id: string, dataUrl: string, name: string) => void
  onImageRemove: (id: string) => void
}

function StepCard({
  step,
  index,
  onUpdate,
  onDelete,
  onImageUpload,
  onImageRemove,
}: {
  step: Step
  index: number
  onUpdate: (id: string, field: 'description', value: string) => void
  onDelete: (id: string) => void
  onImageUpload: (id: string, dataUrl: string, name: string) => void
  onImageRemove: (id: string) => void
}) {
  const [isEditing, setIsEditing] = useState(step.description === '')
  const [showImagePreview, setShowImagePreview] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const stepNumber = String(index + 1).padStart(2, '0')
  const hasContent = step.description.trim().length > 0

  function handleTextareaInput(e: React.FormEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onImageUpload(step.id, reader.result as string, file.name)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="group bg-surface-container-lowest rounded-xl p-6 transition-colors hover:bg-surface-container-highest/30">
      <div className="flex flex-row items-start">
        {/* Step number */}
        <div
          className={`font-label text-2xl font-bold w-16 pt-1 shrink-0 ${
            hasContent ? 'text-primary' : 'text-outline'
          }`}
        >
          {stepNumber}
        </div>

        {/* Description */}
        <div className="flex-1 pr-4 min-w-0">
          {isEditing ? (
            <textarea
              autoFocus
              className="ds-input w-full bg-transparent border-none p-0 text-[1.0rem] text-on-surface resize-none overflow-hidden focus:ring-0"
              placeholder="Describe the action taken..."
              rows={1}
              value={step.description}
              onChange={(e) => onUpdate(step.id, 'description', e.target.value)}
              onInput={handleTextareaInput}
              onBlur={() => setIsEditing(false)}
              ref={(el) => {
                if (el) {
                  el.style.height = 'auto'
                  el.style.height = `${el.scrollHeight}px`
                }
              }}
            />
          ) : (
            <p
              className={`text-[1.0rem] cursor-text min-h-[2.5rem] ${
                hasContent ? 'text-on-surface' : 'text-outline'
              }`}
              onClick={() => setIsEditing(true)}
            >
              {hasContent ? step.description : 'Describe the action taken...'}
            </p>
          )}

          {/* Image area */}
          {step.image && (
            <div className="mt-3">
              <div
                className="relative inline-block cursor-pointer"
                onClick={() => setShowImagePreview(true)}
              >
                <img
                  src={step.image}
                  alt={step.imageName || 'Step image'}
                  className="max-h-40 rounded-lg border border-outline-variant/30 object-cover"
                />
                <span className="absolute bottom-1 right-1 bg-black/50 text-white text-xs px-2 py-0.5 rounded font-label">
                  {step.imageName}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex space-x-1 shrink-0 pt-1">
          <button
            className="text-outline hover:text-primary transition-colors p-2 rounded-md hover:bg-surface-container-high"
            title="Edit step"
            onClick={() => setIsEditing(true)}
          >
            <span className="material-symbols-outlined text-[1.25rem]">edit</span>
          </button>
          <button
            className="text-outline hover:text-primary transition-colors p-2 rounded-md hover:bg-surface-container-high"
            title="Upload image"
            onClick={() => fileInputRef.current?.click()}
          >
            <span className="material-symbols-outlined text-[1.25rem]">
              {step.image ? 'image' : 'add_photo_alternate'}
            </span>
          </button>
          {step.image && (
            <button
              className="text-outline hover:text-error transition-colors p-2 rounded-md hover:bg-error-container/10"
              title="Remove image"
              onClick={() => onImageRemove(step.id)}
            >
              <span className="material-symbols-outlined text-[1.25rem]">hide_image</span>
            </button>
          )}
          <button
            className="text-outline hover:text-error transition-colors p-2 rounded-md hover:bg-error-container/10"
            title="Delete step"
            onClick={() => onDelete(step.id)}
          >
            <span className="material-symbols-outlined text-[1.25rem]">delete</span>
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Fullscreen image preview modal */}
      {showImagePreview && step.image && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-8"
          onClick={() => setShowImagePreview(false)}
        >
          <div className="relative max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={step.image}
              alt={step.imageName || 'Step image'}
              className="max-w-full max-h-[80vh] rounded-xl object-contain"
            />
            <button
              className="absolute top-3 right-3 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
              onClick={() => setShowImagePreview(false)}
            >
              <span className="material-symbols-outlined text-[1.25rem]">close</span>
            </button>
            <p className="mt-2 text-center text-white/70 font-label text-sm">{step.imageName}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function StepsSection({
  steps,
  onAdd,
  onUpdate,
  onDelete,
  onImageUpload,
  onImageRemove,
}: Props) {
  return (
    <div className="mb-16">
      <div className="flex justify-between items-end mb-8">
        <h2 className="font-headline text-[1.75rem] font-semibold tracking-[-0.02em] text-on-surface">
          Execution Sequence
        </h2>
        <button
          className="bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-lg px-6 py-2 font-body font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:opacity-90 transition-opacity flex items-center space-x-2"
          onClick={onAdd}
        >
          <span className="material-symbols-outlined text-[1.25rem]">add</span>
          <span>Add Step</span>
        </button>
      </div>

      {steps.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-xl p-12 flex flex-col items-center justify-center text-center border-2 border-dashed border-outline-variant/30">
          <span className="material-symbols-outlined text-[3rem] text-outline mb-3">
            format_list_numbered
          </span>
          <p className="text-on-surface-variant font-body">
            No steps yet. Click <span className="font-semibold text-primary">Add Step</span> to begin
            documenting the execution sequence.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {steps.map((step, index) => (
            <StepCard
              key={step.id}
              step={step}
              index={index}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onImageUpload={onImageUpload}
              onImageRemove={onImageRemove}
            />
          ))}
        </div>
      )}
    </div>
  )
}
