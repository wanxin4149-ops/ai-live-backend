import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  const { session_id, limit = 50 } = req.query

  if (req.method === 'GET') {
    let query = supabase.from('live_comments').select('*')
      .order('created_at', { ascending: false }).limit(Number(limit))
    if (session_id) query = query.eq('session_id', session_id)
    const { data, error } = await query
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'POST') {
    const { session_id, username, content, ai_reply, platform } = req.body
    if (!content) return res.status(400).json({ error: 'content required' })
    const { data, error } = await supabase
      .from('live_comments').insert({ session_id, username, content, ai_reply, platform })
      .select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data)
  }

  res.status(405).json({ error: 'Method not allowed' })
}
