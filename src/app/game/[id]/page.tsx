import { createClient } from '@/lib/supabase-server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import GameBoard from '@/components/GameBoard'
import GameChat from '@/components/GameChat'
import { ArrowLeft, Copy } from 'lucide-react'
import type { Game } from '@/lib/supabase'
import CopyLinkButton from '@/components/CopyLinkButton'

interface PageProps {
    params: Promise<{ id: string }>
}

export default async function GamePage({ params }: PageProps) {
    const { id } = await params
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth/login')

    // Traer el juego
    const { data: game, error } = await supabase
        .from('games')
        .select('*')
        .eq('id', id)
        .single()

    if (error || !game) notFound()

    // Traer perfiles de ambos jugadores
    const playerIds = [game.player_x, game.player_o].filter(Boolean) as string[]
    const { data: profiles } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('id', playerIds)

    const profileMap = Object.fromEntries(profiles?.map(p => [p.id, p.display_name]) ?? [])

    const playerXUsername = profileMap[game.player_x] ?? 'Jugador X'
    const playerOUsername = game.player_o ? (profileMap[game.player_o] ?? 'Jugador O') : null

    // Traer mensajes iniciales (con perfil del sender)
    const { data: messages } = await supabase
        .from('messages')
        .select('*, profiles(display_name)')
        .eq('game_id', id)
        .order('created_at', { ascending: true })
        .limit(50)

    const typedGame = game as Game

    return (
        <div className="grid-bg min-h-screen" style={{ background: 'var(--bg-primary)' }}>
            {/* Header */}
            <header style={{ borderBottom: '1px solid var(--border)', background: 'rgba(9,9,11,0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100 }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                    <Link
                        href="/dashboard"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500, transition: 'color 0.2s' }}
                    >
                        <ArrowLeft size={16} />
                        Lobby
                    </Link>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '28px', height: '28px', background: 'linear-gradient(135deg, #a855f7, #7c3aed)', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>✕</div>
                        <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>Partida en curso</span>
                    </div>

                    {typedGame.status === 'waiting' && (
                        <CopyLinkButton />
                    )}
                    {typedGame.status !== 'waiting' && <div style={{ width: '80px' }} />}
                </div>
            </header>

            {/* Layout principal */}
            <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px', display: 'grid', gridTemplateColumns: 'minmax(300px, 480px) 1fr', gap: '24px', alignItems: 'start' }}>
                {/* Tablero */}
                <div>
                    {/* Player badges */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: '999px' }}>
                            <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#a855f7' }}>✕</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{playerXUsername}</span>
                        </div>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600 }}>VS</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)', borderRadius: '999px' }}>
                            <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#06b6d4' }}>○</span>
                            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: playerOUsername ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                {playerOUsername ?? 'Esperando...'}
                            </span>
                        </div>
                    </div>

                    <GameBoard
                        initialGame={typedGame}
                        userId={user.id}
                        playerXUsername={playerXUsername}
                        playerOUsername={playerOUsername}
                    />

                    {typedGame.status === 'finished' && (
                        <div style={{ marginTop: '16px', textAlign: 'center' }}>
                            <Link
                                href="/dashboard"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, #a855f7, #7c3aed)', borderRadius: '8px', color: 'white', padding: '10px 20px', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}
                            >
                                Volver al Lobby
                            </Link>
                        </div>
                    )}
                </div>

                {/* Chat */}
                <div style={{ height: 'calc(100vh - 160px)', minHeight: '400px', maxHeight: '700px' }}>
                    <GameChat
                        gameId={id}
                        userId={user.id}
                        initialMessages={messages ?? []}
                        playerXUsername={playerXUsername}
                        playerOUsername={playerOUsername}
                        playerXId={game.player_x}
                    />
                </div>
            </main>
        </div>
    )
}
