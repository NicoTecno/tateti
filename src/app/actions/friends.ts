'use server'

import { createClient } from '@/lib/supabase-server'
import { revalidatePath } from 'next/cache'

export async function sendFriendRequest(targetUsername: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'No autenticado' }

    // 1. Encontrar al usuario por display_name
    const { data: targetUser, error: findError } = await supabase
        .from('profiles')
        .select('id')
        .eq('display_name', targetUsername.toLowerCase())
        .single()

    if (findError || !targetUser) return { error: 'Usuario no encontrado' }
    if (targetUser.id === user.id) return { error: 'No podés agregarte a vos mismo' }

    // 2. Verificar si ya existe una relación
    const { data: existing } = await supabase
        .from('friendships')
        .select('*')
        .or(`and(user_id.eq.${user.id},friend_id.eq.${targetUser.id}),and(user_id.eq.${targetUser.id},friend_id.eq.${user.id})`)
        .single()

    if (existing) {
        if (existing.status === 'accepted') return { error: 'Ya son amigos' }
        if (existing.status === 'pending') return { error: 'Ya hay una solicitud pendiente' }
    }

    // 3. Crear solicitud
    const { error: insertError } = await supabase
        .from('friendships')
        .insert({
            user_id: user.id,
            friend_id: targetUser.id,
            status: 'pending'
        })

    if (insertError) return { error: insertError.message }

    revalidatePath('/dashboard')
    return { success: true }
}

export async function handleFriendRequest(requestId: string, action: 'accept' | 'reject') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'No autenticado' }

    if (action === 'reject') {
        const { error } = await supabase
            .from('friendships')
            .delete()
            .eq('id', requestId)
            .eq('friend_id', user.id)

        if (error) return { error: error.message }
    } else {
        const { error } = await supabase
            .from('friendships')
            .update({ status: 'accepted' })
            .eq('id', requestId)
            .eq('friend_id', user.id)

        if (error) return { error: error.message }
    }

    revalidatePath('/dashboard')
    return { success: true }
}

export async function removeFriend(friendId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'No autenticado' }

    const { error } = await supabase
        .from('friendships')
        .delete()
        .or(`and(user_id.eq.${user.id},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${user.id})`)

    if (error) return { error: error.message }

    revalidatePath('/dashboard')
    return { success: true }
}
