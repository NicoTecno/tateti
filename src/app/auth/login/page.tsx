'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Eye, EyeOff, LogIn, Loader2 } from 'lucide-react'

// Componente interno que usa useSearchParams (requiere Suspense)
function LoginForm() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    useEffect(() => {
        if (searchParams.get('error') === 'auth_callback_failed') {
            setError('Error de autenticación. Por favor intentá de nuevo.')
        }
        if (searchParams.get('registered') === 'true') {
            setMessage('¡Cuenta creada! Revisá tu email para confirmar tu cuenta.')
        }
    }, [searchParams])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        const { error } = await supabase.auth.signInWithPassword({ email, password })

        if (error) {
            let message = error.message
            if (message.toLowerCase().includes('rate limit')) {
                message = '⚠️ Demasiados intentos. Por favor esperá unos minutos antes de intentar de nuevo.'
            } else if (message === 'Invalid login credentials') {
                message = 'Email o contraseña incorrectos.'
            }
            setError(message)
            setLoading(false)
        } else {
            router.push('/dashboard')
            router.refresh()
        }
    }

    return (
        <div className="auth-card fade-in-up" style={{ position: 'relative', zIndex: 1 }}>
            {/* Logo / Brand */}
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <div
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '56px',
                        height: '56px',
                        background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                        borderRadius: '14px',
                        marginBottom: '16px',
                        boxShadow: '0 4px 20px rgba(168,85,247,0.4)',
                    }}
                >
                    <span style={{ fontSize: '28px' }}>✕</span>
                </div>
                <h1
                    className="glow-text"
                    style={{
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        color: 'var(--text-primary)',
                        letterSpacing: '-0.02em',
                    }}
                >
                    Ta-Te-Ti Social
                </h1>
                <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.9rem' }}>
                    Bienvenido de nuevo 👋
                </p>
            </div>

            {/* Mensaje de éxito */}
            {message && (
                <div
                    style={{
                        background: 'rgba(34,197,94,0.1)',
                        border: '1px solid rgba(34,197,94,0.3)',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        marginBottom: '20px',
                        color: 'var(--success)',
                        fontSize: '0.875rem',
                    }}
                >
                    {message}
                </div>
            )}

            {/* Error */}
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

            {/* Form */}
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                            autoComplete="current-password"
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
                </div>

                <button
                    id="login-btn"
                    type="submit"
                    className="btn-primary"
                    disabled={loading}
                    style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                    {loading ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Ingresando...
                        </>
                    ) : (
                        <>
                            <LogIn size={18} />
                            Ingresar
                        </>
                    )}
                </button>
            </form>

            {/* Divider */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    margin: '24px 0',
                }}
            >
                <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>¿No tenés cuenta?</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>

            <Link
                href="/auth/register"
                id="register-link"
                style={{
                    display: 'block',
                    textAlign: 'center',
                    color: 'var(--accent)',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                    textDecoration: 'none',
                    padding: '10px',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    transition: 'border-color 0.2s, background 0.2s',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent)'
                    e.currentTarget.style.background = 'rgba(168,85,247,0.05)'
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.background = 'transparent'
                }}
            >
                Crear cuenta gratis →
            </Link>
        </div>
    )
}

// Skeleton loader para el Suspense fallback
function LoginSkeleton() {
    return (
        <div className="auth-card" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                <div style={{ width: '56px', height: '56px', background: 'var(--bg-card-hover)', borderRadius: '14px', margin: '0 auto 16px', animation: 'pulse-dot 1.5s ease infinite' }} />
                <div style={{ height: '28px', background: 'var(--bg-card-hover)', borderRadius: '6px', width: '60%', margin: '0 auto 8px' }} />
                <div style={{ height: '16px', background: 'var(--bg-card-hover)', borderRadius: '6px', width: '40%', margin: '0 auto' }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ height: '44px', background: 'var(--bg-card-hover)', borderRadius: '8px' }} />
                <div style={{ height: '44px', background: 'var(--bg-card-hover)', borderRadius: '8px' }} />
                <div style={{ height: '44px', background: 'var(--bg-card-hover)', borderRadius: '8px' }} />
            </div>
        </div>
    )
}

// Page principal con Suspense boundary (requerido por useSearchParams en Next.js)
export default function LoginPage() {
    return (
        <div
            className="grid-bg min-h-screen flex items-center justify-center p-4"
            style={{ background: 'var(--bg-primary)' }}
        >
            {/* Glow ambiental */}
            <div
                style={{
                    position: 'fixed',
                    top: '20%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '600px',
                    height: '300px',
                    background: 'radial-gradient(ellipse, rgba(168,85,247,0.12) 0%, transparent 70%)',
                    pointerEvents: 'none',
                    zIndex: 0,
                }}
            />
            <Suspense fallback={<LoginSkeleton />}>
                <LoginForm />
            </Suspense>
        </div>
    )
}
