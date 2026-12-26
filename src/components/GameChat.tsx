'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { sendMessage } from '@/app/actions/game'
import { Send, Loader2 } from 'lucide-react'

interface MessageRow {
    id: string
    user_id: string
    content: string
    created_at: string
    profiles?: { display_name: string } | null
}

interface GameChatProps {
    gameId: string
    userId: string
    initialMessages: MessageRow[]
    playerXUsername: string
    playerOUsername: string | null
    playerXId: string
}

export default function GameChat({
    gameId,
    userId,
    initialMessages,
    playerXUsername,
    playerOUsername,
    playerXId,
}: GameChatProps) {
    const [messages, setMessages] = useState<MessageRow[]>(initialMessages)
    const [text, setText] = useState('')
    const [sending, setSending] = useState(false)
    const bottomRef = useRef<HTMLDivElement>(null)

    // Scroll al final cuando llegan mensajes
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    // Realtime para mensajes
    useEffect(() => {
        const channel = supabase
            .channel(`chat-${gameId}`)
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'messages', filter: `game_id=eq.${gameId}` },
                async (payload) => {
                    const newMsg = payload.new as MessageRow
                    // Enriquecer con username
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('display_name')
                        .eq('id', newMsg.user_id)
                        .single()

                    setMessages((prev) => [
                        ...prev,
                        { ...newMsg, profiles: profile ?? null },
                    ])
                }
            )
            .subscribe()

        return () => { supabase.removeChannel(channel) }
    }, [gameId])

    const getUsernameById = (userId: string, msg: MessageRow) => {
        if (msg.profiles?.display_name) return msg.profiles.display_name
        if (userId === playerXId) return playerXUsername
        return playerOUsername ?? 'Jugador'
    }

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!text.trim() || sending) return
        setSending(true)
        const { error } = await sendMessage(gameId, text)
        if (error) alert(error)
        setText('')
        setSending(false)
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1rem' }}>💬</span>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>Chat de partida</span>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: 0 }}>
                {messages.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginTop: '20px' }}>
                        ¡Rompan el hielo! 🧊
                    </p>
                ) : messages.map((msg) => {
                    const isMe = msg.user_id === userId
                    const senderName = getUsernameById(msg.user_id, msg)
                    return (
                        <div
                            key={msg.id}
                            style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', gap: '2px' }}
                        >
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem', padding: '0 4px' }}>
                                {senderName}
                            </span>
                            <div
                                style={{
                                    maxWidth: '80%',
                                    padding: '8px 12px',
                                    borderRadius: isMe ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                                    background: isMe
                                        ? 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(124,58,237,0.3))'
                                        : 'var(--bg-secondary)',
                                    border: `1px solid ${isMe ? 'rgba(168,85,247,0.2)' : 'var(--border)'}`,
                                    color: 'var(--text-primary)',
                                    fontSize: '0.875rem',
                                    wordBreak: 'break-word',
                                    lineHeight: 1.4,
                                }}
                            >
                                {msg.content}
                            </div>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', padding: '0 4px' }}>
                                {new Date(msg.created_at).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    )
                })}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form
                onSubmit={handleSend}
                style={{ padding: '12px', borderTop: '1px solid var(--border)', display: 'flex', gap: '8px' }}
            >
                <input
                    id="chat-input"
                    type="text"
                    className="input-field"
                    placeholder="Escribí un mensaje..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    maxLength={200}
                    disabled={sending}
                    style={{ fontSize: '0.85rem', padding: '8px 12px' }}
                />
                <button
                    id="chat-send-btn"
                    type="submit"
                    disabled={!text.trim() || sending}
                    style={{
                        background: 'linear-gradient(135deg, #a855f7, #7c3aed)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer',
                        padding: '8px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'opacity 0.2s',
                        opacity: !text.trim() || sending ? 0.5 : 1,
                        flexShrink: 0,
                    }}
                >
                    {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
            </form>
        </div>
    )
}
