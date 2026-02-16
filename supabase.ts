import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_KEY || ''

// Export supabase client only if URL is present to avoid runtime crashes
export const supabase = (SUPABASE_URL && SUPABASE_URL.startsWith('http'))
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null as any; 
