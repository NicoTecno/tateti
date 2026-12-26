'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

// Crea un nuevo juego y retorna su ID
export async function createGame(): Promise<{ gameId: string | null; error: string | null }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { gameId: null, error: 'No autenticado' }

    const emptyBoard = Array(9).fill('')

    const { data, error } = await supabase
        .from('games')
        .insert({
            player_x: user.id,
            player_o: null,
            board: emptyBoard,
            turn: user.id,
            winner: null,
            status: 'waiting',
        })
        .select('id')
        .single()

    if (error) return { gameId: null, error: error.message }
    return { gameId: data.id, error: null }
}

// Une al usuario actual como jugador O
export async function joinGame(gameId: string): Promise<{ error: string | null }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'No autenticado' }

    // Verificar que el juego existe y está esperando
    const { data: game, error: fetchError } = await supabase
        .from('games')
        .select('*')
        .eq('id', gameId)
        .single()

    if (fetchError || !game) return { error: 'Partida no encontrada' }
    if (game.status !== 'waiting') return { error: 'La partida ya está en curso o finalizó' }
    if (game.player_x === user.id) return { error: 'No podés unirte a tu propia partida' }

    const { error } = await supabase
        .from('games')
        .update({ player_o: user.id, status: 'playing' })
        .eq('id', gameId)

    if (error) return { error: error.message }

    revalidatePath('/dashboard')
    return { error: null }
}

// Hace un movimiento en el tablero
export async function makeMove(
    gameId: string,
    position: number
): Promise<{ error: string | null }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'No autenticado' }

    const { data: game, error: fetchError } = await supabase
        .from('games')
        .select('*')
        .eq('id', gameId)
        .single()

    if (fetchError || !game) return { error: 'Partida no encontrada' }
    if (game.status !== 'playing') return { error: 'La partida no está activa' }

    const isPlayerX = game.player_x === user.id
    const isPlayerO = game.player_o === user.id
    if (!isPlayerX && !isPlayerO) return { error: 'No sos parte de esta partida' }

    const myMark = isPlayerX ? 'X' : 'O'
    if (game.turn !== user.id) return { error: 'No es tu turno' }

    const board: string[] = Array.isArray(game.board) ? [...game.board] : Array(9).fill('')
    if (board[position] !== '' && board[position] !== null) return { error: 'Posición ocupada' }

    board[position] = myMark

    let newStatus: 'playing' | 'finished' = 'playing'
    let winnerId: string | null = null

    const winnerChar = checkWinner(board)
    if (winnerChar) {
        newStatus = 'finished'
        winnerId = winnerChar === 'X' ? game.player_x : (game.player_o || '')
    } else if (!board.includes('') && !board.includes(null)) { // Check for draw
        newStatus = 'finished'
    }

    const updates: Record<string, any> = {
        board,
        turn: isPlayerX ? game.player_o : game.player_x,
        updated_at: new Date().toISOString(),
    }

    if (newStatus === 'finished') {
        updates.status = newStatus
        updates.winner = winnerId
        updates.turn = null
    }

    const { error } = await supabase
        .from('games')
        .update(updates)
        .eq('id', gameId)

    return { error: error?.message ?? null }
}

// Envía un mensaje al chat de la partida
export async function sendMessage(
    gameId: string,
    content: string
): Promise<{ error: string | null }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'No autenticado' }
    if (!content.trim()) return { error: 'Mensaje vacío' }

    const { error } = await supabase
        .from('messages')
        .insert({ game_id: gameId, user_id: user.id, content: content.trim() })

    return { error: error?.message ?? null }
}

// Lógica de detección de ganador
function checkWinner(board: string[]): 'X' | 'O' | null {
    const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // filas
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // columnas
        [0, 4, 8], [2, 4, 6],             // diagonales
    ]
    for (const [a, b, c] of lines) {
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a] as 'X' | 'O'
        }
    }
    return null
}
