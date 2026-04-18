export interface Step {
  id: string
  description: string
  image: string | null
  imageName: string | null
}

export interface Reference {
  id: string
  value: string
  type: 'document' | 'sharepoint' | 'unknown'
}

export interface TaskData {
  taskName: string
  technicianName: string
  date: string
  steps: Step[]
  references: Reference[]
}
