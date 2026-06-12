import { supabase } from '../lib/supabase.js'
import { cors } from '../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return
  const { error } = await supabase.from('live_rooms').select('id').limit(1)
  if (error) return res.status(500).json({ status: 'error', db: error.message })
  res.json({ status: 'ok', db: 'connected', time: new Date().toISOString() })
}
