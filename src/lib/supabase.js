import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || 'https://llhawjzfvspwboknsceb.supabase.co'
// Publishable key memang boleh ada di kode aplikasi; data dilindungi Row Level Security.
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_XEw3ExQiJ_O1VJsm0uHWyA_nnRdWOPl'

export const supabase = url && key ? createClient(url, key) : null
export const BUCKET = 'oral-photos'
