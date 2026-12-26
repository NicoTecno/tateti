import Link from 'next/link'

export default function NotFound() {
    return (
        <div
            className="grid-bg min-h-screen flex items-center justify-center p-4"
            style={{ background: 'var(--bg-primary)' }}
        >
            <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '5rem', marginBottom: '16px' }}>🔍</p>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
                    Partida no encontrada
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                    El link puede estar incorrecto o la partida fue eliminada.
                </p>
                <Link
                    href="/dashboard"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                        borderRadius: '8px',
                        color: 'white',
                        padding: '12px 24px',
                        textDecoration: 'none',
                        fontWeight: 600,
                    }}
                >
                    Ir al Lobby
                </Link>
            </div>
        </div>
    )
}
