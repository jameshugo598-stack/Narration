import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://locdrgyvkfcenjgboeft.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_StGtoNZrVM19D17lnya4pA_BcqTUXU8'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
