import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Check your .env.local file.'
  )
}

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

// Database type definitions (matching existing Supabase tables)
export type Profile = {
  id: string
  display_name: string
  friend_code: string
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export type Friendship = {
  id: string
  user_id: string
  friend_id: string
  status: 'pending' | 'accepted' | 'rejected'
  created_at: string
}

export type Game = {
  id: string
  player_x: string
  player_o: string
  board: string[] // Array of 9 cells: 'X' | 'O' | ''
  turn: string | null
  winner: string | null
  status: 'waiting' | 'playing' | 'finished'
  created_at: string
  updated_at: string
}

export type Message = {
  id: string
  game_id: string
  user_id: string
  content: string
  created_at: string
}
