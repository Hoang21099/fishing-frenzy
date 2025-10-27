import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Player {
  id: string;
  sushi: number;
  sashimi: number;
  hard_zone_attempts: number;
  created_at: string;
  updated_at: string;
}

export interface Reward {
  id: string;
  player_id: string;
  reward_type: string;
  value: number;
  caught_at: string;
}
