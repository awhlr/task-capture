/**
 * SVT Document naming convention
 *   SVT-{TYPE}-{DEPARTMENT}-{NUMBER 000 format}_Name_of_Document
 *
 * Edit DOCUMENT_TYPES and DEPARTMENTS to match your document library.
 * The validation logic in `validateDocInput` reads these objects directly —
 * no other files need to change when you add new codes.
 */

// ── Document type codes ────────────────────────────────────────────────────────
export const DOCUMENT_TYPES: Record<string, string> = {
  SOP:  'Standard Operating Procedure',
  WI:   'Work Instruction',
  FRM: 'Form / Template',
}

// ── Department codes ───────────────────────────────────────────────────────────
export const DEPARTMENTS: Record<string, string> = {
  QC:  'Quality Assurance',
  MNT: 'Maintenance & Repair',
  OPS: 'Operations',
  ADM: 'Administration',
}

// ── Constants ──────────────────────────────────────────────────────────────────
export const DOC_PREFIX = 'SVT'

export const SHAREPOINT_REGEX = /^https?:\/\/[a-zA-Z0-9-]+\.sharepoint\.com\/.+/

// ── Validation ─────────────────────────────────────────────────────────────────

export type Suggestion = { code: string; label: string }

export type ValidationState =
  | { status: 'empty' }
  | {
      status: 'doc-incomplete'
      hint: string
      suggestions?: Suggestion[]
      /** Which segment the suggestions apply to (for click-to-complete) */
      segment?: 'type' | 'department'
    }
  | {
      status: 'doc-error'
      segment: 'prefix' | 'type' | 'department' | 'number' | 'name'
      message: string
      suggestions?: Suggestion[]
    }
  | {
      status: 'doc-valid'
      typeCode: string
      typeLabel: string
      deptCode: string
      deptLabel: string
      number: string
      name: string | null
    }
  | { status: 'url-valid' }
  | { status: 'url-invalid'; message: string }

function toSuggestions(record: Record<string, string>, filter = ''): Suggestion[] {
  return Object.entries(record)
    .filter(([code]) => code.startsWith(filter.toUpperCase()))
    .map(([code, label]) => ({ code, label }))
}

export function validateDocInput(raw: string): ValidationState {
  const input = raw.trim()

  if (!input) return { status: 'empty' }

  // ── URL branch ───────────────────────────────────────────────────────────────
  if (input.startsWith('http://') || input.startsWith('https://')) {
    return SHAREPOINT_REGEX.test(input)
      ? { status: 'url-valid' }
      : { status: 'url-invalid', message: 'Must be a SharePoint URL — https://…sharepoint.com/…' }
  }

  // ── Document ID branch ───────────────────────────────────────────────────────
  const parts = input.split('-')
  const [prefixRaw, typeRaw, deptRaw, ...rest] = parts

  // Segment 1 — prefix (SVT)
  if (!DOC_PREFIX.startsWith(prefixRaw.toUpperCase())) {
    return {
      status: 'doc-error',
      segment: 'prefix',
      message: `Document IDs must begin with "${DOC_PREFIX}"`,
    }
  }
  if (prefixRaw.toUpperCase() !== DOC_PREFIX) {
    return { status: 'doc-incomplete', hint: `Start with "${DOC_PREFIX}-"` }
  }
  if (parts.length === 1) {
    return { status: 'doc-incomplete', hint: `Add a document type — e.g. ${DOC_PREFIX}-SOP-` }
  }

  // Segment 2 — type code
  const typeUpper = typeRaw?.toUpperCase() ?? ''
  const typeKeys = Object.keys(DOCUMENT_TYPES)
  if (!typeKeys.includes(typeUpper)) {
    const matches = toSuggestions(DOCUMENT_TYPES, typeUpper)
    if (typeUpper === '') {
      return {
        status: 'doc-incomplete',
        hint: 'Add a document type code',
        suggestions: toSuggestions(DOCUMENT_TYPES),
        segment: 'type',
      }
    }
    if (matches.length > 0) {
      return {
        status: 'doc-incomplete',
        hint: `Did you mean one of these?`,
        suggestions: matches,
        segment: 'type',
      }
    }
    return {
      status: 'doc-error',
      segment: 'type',
      message: `"${typeUpper}" is not a recognised type code`,
      suggestions: toSuggestions(DOCUMENT_TYPES),
    }
  }
  if (parts.length === 2) {
    return {
      status: 'doc-incomplete',
      hint: `Add a department code — e.g. ${DOC_PREFIX}-${typeUpper}-ENG-`,
    }
  }

  // Segment 3 — department code
  const deptUpper = deptRaw?.toUpperCase() ?? ''
  const deptKeys = Object.keys(DEPARTMENTS)
  if (!deptKeys.includes(deptUpper)) {
    const matches = toSuggestions(DEPARTMENTS, deptUpper)
    if (deptUpper === '') {
      return {
        status: 'doc-incomplete',
        hint: 'Add a department code',
        suggestions: toSuggestions(DEPARTMENTS),
        segment: 'department',
      }
    }
    if (matches.length > 0) {
      return {
        status: 'doc-incomplete',
        hint: 'Did you mean one of these?',
        suggestions: matches,
        segment: 'department',
      }
    }
    return {
      status: 'doc-error',
      segment: 'department',
      message: `"${deptUpper}" is not a recognised department code`,
      suggestions: toSuggestions(DEPARTMENTS),
    }
  }
  if (parts.length === 3) {
    return {
      status: 'doc-incomplete',
      hint: `Add a 3-digit document number — e.g. ${DOC_PREFIX}-${typeUpper}-${deptUpper}-001`,
    }
  }

  // Segment 4 — number + optional name
  const lastPart = rest.join('-')
  const underscoreIdx = lastPart.indexOf('_')
  const numberStr = underscoreIdx === -1 ? lastPart : lastPart.slice(0, underscoreIdx)
  const nameStr   = underscoreIdx === -1 ? null      : lastPart.slice(underscoreIdx + 1)

  if (numberStr === '') {
    return { status: 'doc-incomplete', hint: 'Add a 3-digit document number (e.g. 001)' }
  }
  if (/^\d{1,2}$/.test(numberStr)) {
    return { status: 'doc-incomplete', hint: `Number must be 3 digits — keep typing (e.g. 00${numberStr})` }
  }
  if (!/^\d{3}$/.test(numberStr)) {
    return {
      status: 'doc-error',
      segment: 'number',
      message: 'Document number must be exactly 3 digits (e.g. 001)',
    }
  }

  // Optional name
  if (nameStr !== null && nameStr !== '' && !/^[A-Za-z0-9][A-Za-z0-9_]*$/.test(nameStr)) {
    return {
      status: 'doc-error',
      segment: 'name',
      message: 'Document name may only contain letters, numbers, and underscores (no spaces)',
    }
  }

  return {
    status: 'doc-valid',
    typeCode:  typeUpper,
    typeLabel: DOCUMENT_TYPES[typeUpper],
    deptCode:  deptUpper,
    deptLabel: DEPARTMENTS[deptUpper],
    number:    numberStr,
    name:      nameStr || null,
  }
}
