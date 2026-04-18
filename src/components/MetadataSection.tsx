'use client'

interface Props {
  taskName: string
  technicianName: string
  date: string
  onChange: (field: 'taskName' | 'technicianName' | 'date', value: string) => void
}

export default function MetadataSection({ taskName, technicianName, date, onChange }: Props) {
  const fields: { key: 'technicianName' | 'taskName' | 'date'; label: string; placeholder: string; type: string }[] = [
    { key: 'technicianName', label: 'Technician Name', placeholder: 'Enter name', type: 'text' },
    { key: 'taskName', label: 'Task Name', placeholder: 'Define task', type: 'text' },
    { key: 'date', label: 'Date', placeholder: 'YYYY-MM-DD', type: 'date' },
  ]

  const values = { taskName, technicianName, date }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
      {fields.map(({ key, label, placeholder, type }) => (
        <div key={key} className="relative group">
          <label className="block font-label text-[0.75rem] uppercase tracking-widest text-on-surface-variant mb-3">
            {label}
          </label>
          <div className="relative">
            <input
              className="ds-input w-full bg-surface-container-highest border-none rounded p-4 pl-5 text-[1.0rem] text-on-surface focus:bg-primary-container transition-colors"
              placeholder={placeholder}
              type={type}
              value={values[key]}
              onChange={(e) => onChange(key, e.target.value)}
            />
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-primary opacity-0 group-focus-within:opacity-100 transition-opacity rounded-l" />
          </div>
        </div>
      ))}
    </div>
  )
}
