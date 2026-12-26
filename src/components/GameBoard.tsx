'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { makeMove } from '@/app/actions/game'
import type { Game } from '@/lib/supabase'

const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
]

function getWinningLine(board: string[]): number[] | null {
    for (const line of WIN_LINES) {
        const [a, b, c] = line
        if (board[a] && board[a] === board[b] && board[a] === board[c]) return line
    }
    return null
}

interface GameBoardProps {
    initialGame: Game
    userId: string
    playerXUsername: string
    playerOUsername: string | null
}

export default function GameBoard({
    initialGame,
    userId,
    playerXUsername,
    playerOUsername,
}: GameBoardProps) {
    const [game, setGame] = useState<Game>(initialGame)
    const [movePending, setMovePending] = useState(false)
    const [lastMove, setLastMove] = useState<number | null>(null)

    const board = useMemo(() => {
        return Array.isArray(game.board)
            ? game.board.map((cell) => cell ?? '')
            : Array(9).fill('')
    }, [game.board])

    const isPlayerX = game.player_x === userId
    const isPlayerO = game.player_o === userId
    const myMark = isPlayerX ? 'X' : isPlayerO ? 'O' : null
    
    // El turno en la DB es el UUID del jugador
    const isMyTurn = userId === game.turn && game.status === 'playing'

    const winLine = game.winner ? getWinningLine(board) : null

    // Realtime subscription
    useEffect(() => {
        const channel = supabase
            .channel(`game-${game.id}`)
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'games', filter: `id=eq.${game.id}` },
                (payload) => {
                    setGame(payload.new as Game)
                }
            )
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [game.id])

    const handleCellClick = useCallback(async (index: number) => {
        if (!isMyTurn || board[index] || movePending || game.status !== 'playing') return
        setMovePending(true)
        setLastMove(index)
        const { error } = await makeMove(game.id, index)
        if (error) alert(error)
        setMovePending(false)
    }, [isMyTurn, board, movePending, game.id, game.status])

    // Renderizar estado del juego
    const renderStatus = () => {
        if (game.status === 'waiting') {
            return (
                <div style={{ textAlign: 'center', padding: '16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '12px' }}>
                    <div className="pulse-dot" style={{ display: 'inline-block', width: '8px', height: '8px', background: '#f59e0b', borderRadius: '50%', marginRight: '8px' }} />
                    <span style={{ color: '#f59e0b', fontWeight: 600, fontSize: '0.9rem' }}>Esperando otro jugador...</span>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>Compartí el link de esta página</p>
                </div>
            )
        }
        if (game.status === 'finished') {
            const iWon = game.winner === userId
            const isDraw = game.winner === null
            return (
                <div style={{ textAlign: 'center', padding: '16px', background: isDraw ? 'rgba(161,161,170,0.08)' : iWon ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${isDraw ? 'rgba(161,161,170,0.25)' : iWon ? 'rgba(34,197,94,0.25)' : 'rgba(239,68,68,0.25)'}`, borderRadius: '12px' }}>
                    <p style={{ fontSize: '2rem', marginBottom: '4px' }}>
                        {isDraw ? '🤝' : iWon ? '🏆' : '💀'}
                    </p>
                    <p style={{ color: isDraw ? 'var(--text-secondary)' : iWon ? 'var(--success)' : 'var(--error)', fontWeight: 700, fontSize: '1.1rem' }}>
                        {isDraw ? '¡Empate!' : iWon ? '¡Ganaste!' : myMark ? '¡Perdiste!' : `Ganó ${game.winner === game.player_x ? playerXUsername : (playerOUsername ?? '?')}`}
                    </p>
                </div>
            )
        }
        // Playing
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '12px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'flex-end' }}>
                    <span style={{ color: game.turn === game.player_x ? '#a855f7' : 'var(--text-muted)', fontWeight: game.turn === game.player_x ? 700 : 400, fontSize: '0.9rem', transition: 'color 0.3s' }}>
                        {playerXUsername}
                        {game.turn === game.player_x && <span style={{ marginLeft: '6px', fontSize: '0.75rem', background: '#a855f7', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>Turno</span>}
                    </span>
                    <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#a855f7', opacity: game.turn === game.player_x ? 1 : 0.3 }}>✕</span>
                </div>
                <div style={{ width: '1px', height: '24px', background: 'var(--border)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, justifyContent: 'flex-start' }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 900, color: '#06b6d4', opacity: game.turn === game.player_o ? 1 : 0.3 }}>○</span>
                    <span style={{ color: game.turn === game.player_o ? '#06b6d4' : 'var(--text-muted)', fontWeight: game.turn === game.player_o ? 700 : 400, fontSize: '0.9rem', transition: 'color 0.3s' }}>
                        {playerOUsername ?? 'Esperando...'}
                        {game.turn === game.player_o && game.status === 'playing' && <span style={{ marginLeft: '6px', fontSize: '0.75rem', background: '#06b6d4', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>Turno</span>}
                    </span>
                </div>
            </div>
        )
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Status bar */}
            {renderStatus()}

            {/* Turn indicator */}
            {game.status === 'playing' && (
                <p style={{ textAlign: 'center', color: isMyTurn ? 'var(--accent)' : 'var(--text-muted)', fontSize: '0.85rem', fontWeight: isMyTurn ? 600 : 400, transition: 'color 0.3s' }}>
                    {isMyTurn ? '⬇ Tu turno' : myMark ? 'Esperando al oponente...' : 'Observando la partida'}
                </p>
            )}

            {/* Board */}
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '8px',
                    padding: '8px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: '16px',
                }}
            >
                {board.map((cell: string, index: number) => {
                    const isWinCell = winLine?.includes(index)
                    const isEmpty = !cell
                    const canPlay = isMyTurn && isEmpty && game.status === 'playing' && !movePending
                    const isLastMove = index === lastMove

                    return (
                        <button
                            key={index}
                            id={`cell-${index}`}
                            onClick={() => handleCellClick(index)}
                            disabled={!canPlay}
                            style={{
                                aspectRatio: '1',
                                background: isWinCell
                                    ? cell === 'X' ? 'rgba(168,85,247,0.2)' : 'rgba(6,182,212,0.2)'
                                    : isLastMove ? 'rgba(255,255,255,0.04)' : 'var(--bg-secondary)',
                                border: isWinCell
                                    ? `2px solid ${cell === 'X' ? 'rgba(168,85,247,0.6)' : 'rgba(6,182,212,0.6)'}`
                                    : '2px solid transparent',
                                borderRadius: '12px',
                                cursor: canPlay ? 'pointer' : 'default',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2.5rem',
                                fontWeight: 900,
                                color: cell === 'X' ? '#a855f7' : '#06b6d4',
                                transition: 'background 0.15s, transform 0.1s, border-color 0.2s',
                                transform: isLastMove ? 'scale(0.96)' : 'scale(1)',
                                animation: cell && !isWinCell ? 'fadeInUp 0.2s ease' : undefined,
                                lineHeight: 1,
                            }}
                            onMouseEnter={(e) => {
                                if (canPlay) {
                                    e.currentTarget.style.background = 'rgba(168,85,247,0.08)'
                                    e.currentTarget.style.transform = 'scale(0.97)'
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (canPlay) {
                                    e.currentTarget.style.background = 'var(--bg-secondary)'
                                    e.currentTarget.style.transform = 'scale(1)'
                                }
                            }}
                        >
                            {cell === 'X' && '✕'}
                            {cell === 'O' && '○'}
                            {isEmpty && canPlay && (
                                <span style={{ color: 'rgba(168,85,247,0.2)', fontSize: '1.5rem' }}>+</span>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* Grid lines overlay label */}
            {game.status === 'playing' && (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                    {movePending ? '⏳ Procesando movimiento...' : `Turno de: ${game.turn === game.player_x ? playerXUsername : (playerOUsername ?? '?')}`}
                </p>
            )}
        </div>
    )
}
