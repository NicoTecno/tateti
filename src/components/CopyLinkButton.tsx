'use client'

import { useState } from 'react'
import { Copy, Check, Share2 } from 'lucide-react'

export default function CopyLinkButton() {
    const [copied, setCopied] = useState(false)

    const copy = () => {
        navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
    }

    return (
        <button
            id="copy-link-btn"
            onClick={copy}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: copied ? 'rgba(34,197,94,0.1)' : 'rgba(168,85,247,0.1)',
                border: `1px solid ${copied ? 'rgba(34,197,94,0.3)' : 'rgba(168,85,247,0.3)'}`,
                borderRadius: '8px',
                color: copied ? 'var(--success)' : 'var(--accent)',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600,
                padding: '7px 14px',
                transition: 'all 0.2s',
            }}
        >
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            {copied ? '¡Copiado!' : 'Compartir link'}
        </button>
    )
}
