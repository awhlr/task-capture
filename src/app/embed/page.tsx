'use client'

/**
 * Embed page — /embed
 *
 * Renders the Task Capture app inside a full-viewport <iframe>.
 * Use this URL when you need to embed the tool in another platform
 * (e.g. a SharePoint "Embed" or "Page Viewer" web part).
 *
 * The iframe src is built from NEXT_PUBLIC_BASE_PATH so it works
 * correctly on both GitHub Pages and an internal server.
 */

import { useState } from 'react'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const APP_URL   = `${BASE_PATH}/`

export default function EmbedPage() {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface">

      {/* Slim host bar */}
      <div className="shrink-0 flex items-center justify-between px-5 py-2.5 bg-surface border-b border-outline-variant/20">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-primary text-[1.125rem]">engineering</span>
          <span className="font-headline font-bold text-sm tracking-tight text-on-surface">
            Servo Valve Technology
          </span>
          <span className="text-outline-variant/60 text-xs font-label">·</span>
          <span className="text-on-surface-variant text-xs font-label">Task Capture</span>
        </div>
        <a
          href={APP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs font-label text-on-surface-variant hover:text-primary transition-colors"
          title="Open in new tab"
        >
          <span className="material-symbols-outlined text-[1.0rem]">open_in_new</span>
          Open full page
        </a>
      </div>

      {/* Loading shimmer — hidden once iframe fires onLoad */}
      {!loaded && (
        <div className="flex-1 flex items-center justify-center bg-surface-container-low">
          <div className="flex flex-col items-center gap-4 text-on-surface-variant">
            <span className="material-symbols-outlined text-[2.5rem] text-outline animate-pulse">
              hourglass_empty
            </span>
            <p className="text-sm font-label">Loading Task Capture…</p>
          </div>
        </div>
      )}

      {/* The app iframe */}
      <iframe
        src={APP_URL}
        title="SVT Task Capture"
        className={`flex-1 w-full border-0 transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0 absolute'
        }`}
        allow="clipboard-write"
        onLoad={() => setLoaded(true)}
      />

    </div>
  )
}
