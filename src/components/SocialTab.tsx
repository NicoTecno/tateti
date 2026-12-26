'use client'

import { useState, useTransition } from 'react'
import { sendFriendRequest, handleFriendRequest, removeFriend } from '@/app/actions/friends'
import { UserPlus, UserCheck, UserX, Search, Loader2, User, Clock } from 'lucide-react'

interface SocialTabProps {
    userId: string
    friends: { id: string, username: string, avatar_url: string | null }[]
    pendingRequests: { id: string, requester: { id: string, username: string } }[]
}

export default function SocialTab({ userId, friends, pendingRequests }: SocialTabProps) {
    const [targetUsername, setTargetUsername] = useState('')
    const [isPending, startTransition] = useTransition()
    const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null)

    const handleSendRequest = (e: React.FormEvent) => {
        e.preventDefault()
        if (!targetUsername.trim()) return

        startTransition(async () => {
            const result = await sendFriendRequest(targetUsername)
            if (result.error) {
                setMessage({ text: result.error, type: 'error' })
            } else {
                setMessage({ text: 'Solicitud enviada correctamente', type: 'success' })
                setTargetUsername('')
            }
            setTimeout(() => setMessage(null), 3000)
        })
    }

    const handleAction = (requestId: string, action: 'accept' | 'reject') => {
        startTransition(async () => {
            const result = await handleFriendRequest(requestId, action)
            if (result.error) alert(result.error)
        })
    }

    const handleRemove = (friendId: string) => {
        if (!confirm('¿Seguro que querés eliminar a este amigo?')) return
        startTransition(async () => {
            const result = await removeFriend(friendId)
            if (result.error) alert(result.error)
        })
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Buscador de amigos */}
            <section style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <UserPlus size={18} color="var(--accent)" />
                    Agregar amigos
                </h3>
                <form onSubmit={handleSendRequest} style={{ display: 'flex', gap: '10px' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Nombre de usuario..."
                            className="input-field"
                            style={{ paddingLeft: '38px', fontSize: '0.85rem' }}
                            value={targetUsername}
                            onChange={(e) => setTargetUsername(e.target.value)}
                            disabled={isPending}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || !targetUsername.trim()}
                        className="btn-primary"
                        style={{ width: 'auto', padding: '0 20px', fontSize: '0.85rem' }}
                    >
                        {isPending ? <Loader2 size={16} className="animate-spin" /> : 'Enviar'}
                    </button>
                </form>
                {message && (
                    <p style={{ marginTop: '12px', fontSize: '0.8rem', color: message.type === 'success' ? 'var(--success)' : 'var(--error)' }}>
                        {message.text}
                    </p>
                )}
            </section>

            {/* Solicitudes pendientes */}
            {pendingRequests.length > 0 && (
                <section>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <Clock size={16} color="var(--warning)" />
                        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>Solicitudes pendientes</h3>
                        <span style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)', borderRadius: '999px', padding: '1px 8px', fontSize: '0.7rem', fontWeight: 700 }}>
                            {pendingRequests.length}
                        </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {pendingRequests.map((req) => (
                            <div key={req.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ width: '32px', height: '32px', background: 'var(--bg-secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <User size={16} color="var(--text-muted)" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{req.requester.username}</span>
                                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        onClick={() => handleAction(req.id, 'accept')}
                                        style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: 'var(--success)', cursor: 'pointer', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        <UserCheck size={14} /> Aceptar
                                    </button>
                                    <button
                                        onClick={() => handleAction(req.id, 'reject')}
                                        style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--error)', cursor: 'pointer', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                                    >
                                        <UserX size={14} /> Rechazar
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Lista de amigos */}
            <section>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <User size={16} color="var(--accent)" />
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>Mis amigos</h3>
                    {friends.length > 0 && (
                        <span style={{ background: 'rgba(168,85,247,0.15)', color: 'var(--accent)', borderRadius: '999px', padding: '1px 8px', fontSize: '0.7rem', fontWeight: 700 }}>
                            {friends.length}
                        </span>
                    )}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
                    {friends.length === 0 ? (
                        <div style={{ gridColumn: '1/-1', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            Todavía no tenés amigos agregados.<br />¡Usa el buscador para conectar con otros jugadores!
                        </div>
                    ) : friends.map((friend) => (
                        <div key={friend.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--accent)' }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                <div style={{ width: '40px', height: '40px', background: 'var(--bg-secondary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                                    👤
                                </div>
                                <div style={{ overflow: 'hidden' }}>
                                    <p style={{ fontWeight: 700, fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{friend.username}</p>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>Online</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    onClick={() => alert('Invitar funcional próximamente')}
                                    style={{ flex: 1, background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.2)', color: 'var(--accent)', cursor: 'pointer', borderRadius: '6px', padding: '6px', fontSize: '0.75rem', fontWeight: 600 }}
                                >
                                    Desafiar
                                </button>
                                <button
                                    onClick={() => handleRemove(friend.id)}
                                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.1)', color: 'var(--error)', cursor: 'pointer', borderRadius: '6px', padding: '6px', fontSize: '0.75rem' }}
                                    title="Eliminar amigo"
                                >
                                    <UserX size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

        </div>
    )
}
