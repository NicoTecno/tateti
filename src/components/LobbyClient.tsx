'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createGame, joinGame } from '@/app/actions/game'
import LogoutButton from '@/components/LogoutButton'
import SocialTab from '@/components/SocialTab'
import { Plus, Users, Swords, Clock, Trophy, ArrowRight, Loader2, Copy, Check, Gamepad2, UserCircle } from 'lucide-react'
import type { Game } from '@/lib/supabase'

interface LobbyClientProps {
    userId: string
    username: string
    myGames: Game[]
    openGames: (Game & { profiles?: { username: string } | null })[]
    friends: { id: string, username: string, avatar_url: string | null }[]
    pendingRequests: { id: string, requester: { id: string, username: string } }[]
}

function GameStatusBadge({ status, winner, userId, playerX }: {
    status: string
    winner: string | null
    userId: string
    playerX: string
}) {
    if (status === 'waiting') return (
        <span style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '999px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 600 }}>
            Esperando...
        </span>
    )
    if (status === 'playing') return (
        <span style={{ background: 'rgba(168,85,247,0.15)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.3)', borderRadius: '999px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 600 }}>
            En juego
        </span>
    )
    if (status === 'finished') {
        if (winner === null) return (
            <span style={{ background: 'rgba(161,161,170,0.15)', color: '#a1a1aa', border: '1px solid rgba(161,161,170,0.3)', borderRadius: '999px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 600 }}>
                Empate
            </span>
        )
        const iWon = winner === userId
        return (
            <span style={{ background: iWon ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', color: iWon ? '#22c55e' : '#ef4444', border: `1px solid ${iWon ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`, borderRadius: '999px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 600 }}>
                {iWon ? '🏆 Ganaste' : '💀 Perdiste'}
            </span>
        )
    }
    return null
}

function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false)
    const copy = () => {
        navigator.clipboard.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }
    return (
        <button onClick={copy} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? 'var(--success)' : 'var(--text-muted)', padding: '4px', display: 'flex', alignItems: 'center' }}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
    )
}

export default function LobbyClient({ userId, username, myGames, openGames, friends, pendingRequests }: LobbyClientProps) {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState<'lobby' | 'social'>('lobby')
    const [isPending, startTransition] = useTransition()
    const [joiningId, setJoiningId] = useState<string | null>(null)
    const [newGameId, setNewGameId] = useState<string | null>(null)

    const handleCreateGame = () => {
        startTransition(async () => {
            const { gameId, error } = await createGame()
            if (error) { alert(error); return }
            if (gameId) {
                setNewGameId(gameId)
            }
        })
    }

    const handleJoinGame = (gameId: string) => {
        setJoiningId(gameId)
        startTransition(async () => {
            const { error } = await joinGame(gameId)
            setJoiningId(null)
            if (error) { alert(error); return }
            router.push(`/game/${gameId}`)
        })
    }

    const activeGames = myGames.filter(g => g.status === 'playing' || g.status === 'waiting')
    const finishedGames = myGames.filter(g => g.status === 'finished')

    return (
        <div className="grid-bg min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            {/* Header */}
            <header style={{ borderBottom: '1px solid var(--border)', background: 'rgba(9,9,11,0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', background: 'linear-gradient(135deg, #a855f7, #7c3aed)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>✕</div>
                        <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>Ta-Te-Ti Social</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            👋 <strong style={{ color: 'var(--text-primary)' }}>{username}</strong>
                        </span>
                        <LogoutButton />
                    </div>
                </div>

                {/* Tabs */}
                <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', borderTop: '1px solid var(--border)', padding: '0 24px' }}>
                    <button
                        onClick={() => setActiveTab('lobby')}
                        style={{
                            padding: '12px 20px',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: activeTab === 'lobby' ? 'var(--accent)' : 'var(--text-muted)',
                            borderBottom: `2px solid ${activeTab === 'lobby' ? 'var(--accent)' : 'transparent'}`,
                            background: 'none',
                            border: activeTab === 'lobby' ? 'none' : 'none',
                            borderLeft: 'none', borderRight: 'none', borderTop: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s'
                        }}
                    >
                        <Gamepad2 size={16} />
                        Lobby
                    </button>
                    <button
                        onClick={() => setActiveTab('social')}
                        style={{
                            padding: '12px 20px',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            color: activeTab === 'social' ? 'var(--accent)' : 'var(--text-muted)',
                            borderBottom: `2px solid ${activeTab === 'social' ? 'var(--accent)' : 'transparent'}`,
                            background: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            transition: 'all 0.2s',
                            position: 'relative'
                        }}
                    >
                        <UserCircle size={16} />
                        Social
                        {pendingRequests.length > 0 && (
                            <span style={{ position: 'absolute', top: '10px', right: '4px', background: 'var(--error)', width: '6px', height: '6px', borderRadius: '50%' }} />
                        )}
                    </button>
                </div>
            </header>

            <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
                {activeTab === 'lobby' ? (
                    <>
                        {/* Hero crear partida */}
                        <div style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(6,182,212,0.1))', border: '1px solid rgba(168,85,247,0.2)', borderRadius: '16px', padding: '32px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px', flexWrap: 'wrap' }}>
                            <div>
                                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
                                    Lobby de Partidas
                                </h1>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                    Creá una partida y compartí el link, o unite a una partida abierta.
                                </p>
                            </div>
                            <button
                                id="create-game-btn"
                                onClick={handleCreateGame}
                                disabled={isPending}
                                className="btn-primary"
                                style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', whiteSpace: 'nowrap' }}
                            >
                                {isPending && !joiningId ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                                Nueva partida
                            </button>
                        </div>

                        {/* Banner nueva partida creada */}
                        {newGameId && (
                            <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '12px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                <span style={{ color: 'var(--success)', fontSize: '1.2rem' }}>✓</span>
                                <div style={{ flex: 1 }}>
                                    <p style={{ color: 'var(--success)', fontWeight: 600, marginBottom: '4px' }}>¡Partida creada!</p>
                                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Compartí este link para que tu oponente se una:</p>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
                                        <code style={{ background: 'var(--bg-card)', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--text-primary)', border: '1px solid var(--border)' }}>
                                            {typeof window !== 'undefined' ? `${window.location.origin}/game/${newGameId}` : `/game/${newGameId}`}
                                        </code>
                                        <CopyButton text={typeof window !== 'undefined' ? `${window.location.origin}/game/${newGameId}` : `/game/${newGameId}`} />
                                    </div>
                                </div>
                                <button
                                    onClick={() => router.push(`/game/${newGameId}`)}
                                    style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '8px', color: 'var(--success)', cursor: 'pointer', padding: '8px 16px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                                >
                                    Ir a la partida <ArrowRight size={14} />
                                </button>
                            </div>
                        )}

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>

                            {/* Partidas abiertas */}
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                    <Users size={18} color="var(--accent)" />
                                    <h2 style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>Partidas abiertas</h2>
                                    {openGames.length > 0 && (
                                        <span style={{ background: 'rgba(168,85,247,0.15)', color: 'var(--accent)', borderRadius: '999px', padding: '1px 8px', fontSize: '0.75rem', fontWeight: 700 }}>{openGames.length}</span>
                                    )}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {openGames.length === 0 ? (
                                        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                            No hay partidas abiertas.<br />
                                            <span style={{ fontSize: '0.8rem' }}>¡Creá una y esperá a alguien!</span>
                                        </div>
                                    ) : openGames.map((game) => (
                                        <div
                                            key={game.id}
                                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', transition: 'border-color 0.2s' }}
                                            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(168,85,247,0.4)')}
                                            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                                        >
                                            <div>
                                                <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                                                    Partida de {(game as Game & { profiles?: { username: string } | null }).profiles?.username ?? 'Jugador'}
                                                </p>
                                                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px' }}>
                                                    {new Date(game.created_at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleJoinGame(game.id)}
                                                disabled={isPending}
                                                style={{ background: 'linear-gradient(135deg, #a855f7, #7c3aed)', border: 'none', borderRadius: '8px', color: 'white', cursor: 'pointer', padding: '8px 16px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', opacity: isPending ? 0.5 : 1 }}
                                            >
                                                {joiningId === game.id ? <Loader2 size={14} className="animate-spin" /> : <Swords size={14} />}
                                                Unirse
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Mis partidas activas */}
                            <section>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                    <Clock size={18} color="#06b6d4" />
                                    <h2 style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>Mis partidas activas</h2>
                                    {activeGames.length > 0 && (
                                        <span style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4', borderRadius: '999px', padding: '1px 8px', fontSize: '0.75rem', fontWeight: 700 }}>{activeGames.length}</span>
                                    )}
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                    {activeGames.length === 0 ? (
                                        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                            Sin partidas activas.<br />
                                            <span style={{ fontSize: '0.8rem' }}>¡Creá o unite a una!</span>
                                        </div>
                                    ) : activeGames.map((game) => (
                                        <div
                                            key={game.id}
                                            onClick={() => router.push(`/game/${game.id}`)}
                                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'border-color 0.2s, background 0.2s' }}
                                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(6,182,212,0.4)'; e.currentTarget.style.background = 'var(--bg-card-hover)' }}
                                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)' }}
                                        >
                                            <div>
                                                <p style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '4px' }}>
                                                    Jugás como <strong style={{ color: game.player_x === userId ? '#a855f7' : '#06b6d4' }}>
                                                        {game.player_x === userId ? 'X' : 'O'}
                                                    </strong>
                                                </p>
                                                <GameStatusBadge status={game.status} winner={game.winner} userId={userId} playerX={game.player_x} />
                                            </div>
                                            <ArrowRight size={16} color="var(--text-muted)" />
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>

                        {/* Historial */}
                        {finishedGames.length > 0 && (
                            <section style={{ marginTop: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                    <Trophy size={18} color="#f59e0b" />
                                    <h2 style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>Historial reciente</h2>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
                                    {finishedGames.slice(0, 6).map((game) => (
                                        <div
                                            key={game.id}
                                            onClick={() => router.push(`/game/${game.id}`)}
                                            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px', cursor: 'pointer', transition: 'border-color 0.2s' }}
                                            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-subtle)')}
                                            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
                                        >
                                            <GameStatusBadge status={game.status} winner={game.winner} userId={userId} playerX={game.player_x} />
                                            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '8px' }}>
                                                {new Date(game.created_at).toLocaleDateString('es-AR')}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}
                    </>
                ) : (
                    <SocialTab
                        userId={userId}
                        friends={friends}
                        pendingRequests={pendingRequests}
                    />
                )}
            </main>
        </div>
    )
}
