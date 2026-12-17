'use client'

import { useState } from 'react'

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="btn btn-quiet"
      onClick={() =>
        navigator.clipboard
          .writeText(email)
          .then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2400)
          })
          .catch(() => {})
      }
    >
      <span aria-live="polite">{copied ? 'Email copied' : 'Copy email'}</span>
    </button>
  )
}
