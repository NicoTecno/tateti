'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Eye, EyeOff, UserPlus, Loader2, CheckCircle } from 'lucide-react'

function PasswordStrength({ password }: { password: string }) {
    const checks = [
        { label: 'Al menos 8 caracteres', ok: password.length >= 8 },
        { label: 'Letra mayúscula', ok: /[A-Z]/.test(password) },
        { label: 'Número', ok: /\d/.test(password) },
    ]
    const passed = checks.filter((c) => c.ok).length

    return (
        <div style={{ marginTop: '8px' }}>
            <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        style={{
                            flex: 1,
                            height: '3px',
                            borderRadius: '2px',
                            background:
                                i < passed
                                    ? passed === 1
                                        ? 'var(--error)'
                                        : passed === 2
                                            ? 'var(--warning)'
                                            : 'var(--success)'
                                    : 'var(--border)',
                            transition: 'background 0.3s',
                        }}
                    />
                ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {checks.map((c, i) => (
                    <span
                        key={i}
                        style={{
                            fontSize: '0.75rem',
                            color: c.ok ? 'var(--success)' : 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '3px',
                            transition: 'color 0.2s',
                        }}
                    >
                        {c.ok ? '✓' : '○'} {c.label}
                    </span>
                ))}
            </div>
        </div>
    )
}

export default function RegisterPage() {
    const router = useRouter()
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (username.length < 3) {
            setError('El nombre de usuario debe tener al menos 3 caracteres.')
            setLoading(false)
            return
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { display_name: username },
                emailRedirectTo: `${window.location.origin}/auth/callback`,
            },
        })

        if (signUpError) {
            let message = signUpError.message
            if (message.toLowerCase().includes('rate limit')) {
                message = '⚠️ Límite de registros alcanzado. Supabase permite pocos registros por hora. Intentá de nuevo más tarde o consultá con el administrador.'
            } else if (message.includes('already registered')) {
                message = 'Este email ya está registrado. ¿Querés iniciar sesión?'
            }
            setError(message)
            setLoading(false)
            return
        }

        // Si el email requiere confirmación
        if (data?.user && !data.session) {
            setSuccess(true)
            setLoading(false)
        } else if (data?.session) {
            // Auto-confirmado (modo desarrollo)
            router.push('/dashboard')
        }
    }

    if (success) {
        return (
            <div
                className="grid-bg min-h-screen flex items-center justify-center p-4"
                style={{ background: 'var(--bg-primary)' }}
            >
                <div className="auth-card fade-in-up" style={{ textAlign: 'center' }}>
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '64px',
                            height: '64px',
                            background: 'rgba(34,197,94,0.1)',
                            borderRadius: '50%',
                            marginBottom: '20px',
                            border: '1px solid rgba(34,197,94,0.3)',
                        }}
                    >
                        <CheckCircle size={32} color="var(--success)" />
                    </div>
                    <h2
                        style={{
                            fontSize: '1.5rem',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            marginBottom: '12px',
                        }}
                    >
                        ¡Cuenta creada!
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
                        Revisá tu bandeja de entrada en{' '}
                        <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>{' '}
                        y hacé clic en el link de confirmación para activar tu cuenta.
                    </p>
                    <Link
                        href="/auth/login"
                        className="btn-primary"
                        style={{
                            display: 'inline-block',
                            textDecoration: 'none',
                            padding: '12px 32px',
                            width: 'auto',
                        }}
                    >
                        Ir al login
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div
            className="grid-bg min-h-screen flex items-center justify-center p-4"
            style={{ background: 'var(--bg-primary)' }}
        >
            <div className="auth-card fade-in-up" style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '56px',
                            height: '56px',
                            background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                            borderRadius: '14px',
                            marginBottom: '16px',
                            boxShadow: '0 4px 20px rgba(6,182,212,0.4)',
                        }}
                    >
                        <span style={{ fontSize: '28px' }}>○</span>
                    </div>
                    <h1
                        style={{
                            fontSize: '1.75rem',
                            fontWeight: 800,
                            color: 'var(--text-primary)',
                            letterSpacing: '-0.02em',
                        }}
                    >
                        Crear cuenta
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.9rem' }}>
                        Unite a Ta-Te-Ti Social 🎮
                    </p>
                </div>

                {error && (
                    <div
                        style={{
                            background: 'rgba(239,68,68,0.1)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            borderRadius: '8px',
                            padding: '12px 16px',
                            marginBottom: '20px',
                            color: 'var(--error)',
                            fontSize: '0.875rem',
                        }}
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label
                            htmlFor="username"
                            style={{
                                display: 'block',
                                color: 'var(--text-secondary)',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                marginBottom: '6px',
                            }}
                        >
                            Nombre de usuario
                        </label>
                        <input
                            id="username"
                            type="text"
                            className="input-field"
                            placeholder="jugador123"
                            value={username}
                            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                            required
                            minLength={3}
                            maxLength={20}
                            autoComplete="username"
                        />
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px' }}>
                            Solo letras, números y guiones bajos. Mínimo 3 caracteres.
                        </p>
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            style={{
                                display: 'block',
                                color: 'var(--text-secondary)',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                marginBottom: '6px',
                            }}
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            className="input-field"
                            placeholder="tu@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            style={{
                                display: 'block',
                                color: 'var(--text-secondary)',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                marginBottom: '6px',
                            }}
                        >
                            Contraseña
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                className="input-field"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={8}
                                autoComplete="new-password"
                                style={{ paddingRight: '48px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '14px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--text-muted)',
                                    padding: '4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                }}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        {password && <PasswordStrength password={password} />}
                    </div>

                    <button
                        id="register-btn"
                        type="submit"
                        className="btn-primary"
                        disabled={loading}
                        style={{
                            marginTop: '8px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            background: 'linear-gradient(135deg, #06b6d4, #0891b2)',
                        }}
                    >
                        {loading ? (
                            <>
                                <Loader2 size={18} className="animate-spin" />
                                Creando cuenta...
                            </>
                        ) : (
                            <>
                                <UserPlus size={18} />
                                Crear cuenta
                            </>
                        )}
                    </button>
                </form>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        margin: '24px 0',
                    }}
                >
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>¿Ya tenés cuenta?</span>
                    <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                </div>

                <Link
                    href="/auth/login"
                    id="login-link"
                    style={{
                        display: 'block',
                        textAlign: 'center',
                        color: '#06b6d4',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                        textDecoration: 'none',
                        padding: '10px',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        transition: 'border-color 0.2s, background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#06b6d4'
                        e.currentTarget.style.background = 'rgba(6,182,212,0.05)'
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--border)'
                        e.currentTarget.style.background = 'transparent'
                    }}
                >
                    Iniciar sesión →
                </Link>
            </div>
        </div>
    )
}
