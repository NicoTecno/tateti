'use client'

import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'

export default function LogoutButton() {
    const router = useRouter()

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/auth/login')
        router.refresh()
    }

    return (
        <button
            id="logout-btn"
            onClick={handleLogout}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: '8px',
                color: 'var(--error)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 500,
                padding: '8px 14px',
                transition: 'background 0.2s, border-color 0.2s',
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(239,68,68,0.2)'
                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.5)'
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(239,68,68,0.1)'
                e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)'
            }}
        >
            <LogOut size={15} />
            Salir
        </button>
    )
}
