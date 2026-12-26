import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import LobbyClient from '@/components/LobbyClient'

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/auth/login')

    const username = user.user_metadata?.username || user.user_metadata?.display_name || user.email?.split('@')[0] || 'Jugador'

    // 1. Buscar mis partidas activas (como X o como O)
    const { data: myGames } = await supabase
        .from('games')
        .select('*')
        .or(`player_x.eq.${user.id},player_o.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(10)

    // 2. Partidas que están esperando jugador (no mis propias)
    const { data: openGames } = await supabase
        .from('games')
        .select(`*, profiles:profiles!games_player_x_fkey(display_name)`)
        .eq('status', 'waiting')
        .neq('player_x', user.id)
        .order('created_at', { ascending: false })
        .limit(10)

    // 3. Fetch mis amigos (aceptados)
    const { data: friendships } = await supabase
        .from('friendships')
        .select(`
            id,
            user_id,
            friend_id,
            status,
            requester:profiles!friendships_user_id_fkey(id, display_name, avatar_url),
            addressee:profiles!friendships_friend_id_fkey(id, display_name, avatar_url)
        `)
        .eq('status', 'accepted')
        .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)

    const friendsList = (friendships ?? []).map(f => {
        const other = f.user_id === user.id ? f.addressee : f.requester
        // TypeScript safety check for the join result
        const otherProfile = Array.isArray(other) ? other[0] : other
        return {
            id: otherProfile?.id ?? '',
            username: otherProfile?.display_name ?? 'Desconocido',
            avatar_url: otherProfile?.avatar_url ?? null
        }
    })

    // 4. Fetch solicitudes pendientes (recibidas)
    const { data: pendingRequestsData } = await supabase
        .from('friendships')
        .select(`
            id,
            requester:profiles!friendships_user_id_fkey(id, display_name)
        `)
        .eq('status', 'pending')
        .eq('friend_id', user.id)

    const pendingRequests = (pendingRequestsData ?? []).map(r => {
        const reqProfile = Array.isArray(r.requester) ? r.requester[0] : r.requester
        return {
            id: r.id,
            requester: {
                id: reqProfile?.id ?? '',
                username: reqProfile?.display_name ?? 'Usuario'
            }
        }
    })

    return (
        <LobbyClient
            userId={user.id}
            username={username}
            myGames={myGames ?? []}
            openGames={openGames ?? []}
            friends={friendsList}
            pendingRequests={pendingRequests}
        />
    )
}
