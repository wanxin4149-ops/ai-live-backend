import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  const { id } = req.query

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('voice_library').select('*')
      .eq('is_active', true).order('created_at', { ascending: false })
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'POST') {
    const { name, audio_url, duration_s, tags } = req.body
    if (!name || !audio_url) return res.status(400).json({ error: 'name and audio_url required' })
    const { data, error } = await supabase
      .from('voice_library').insert({ name, audio_url, duration_s, tags })
      .select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data)
  }

  if (req.method === 'PUT') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const updates = req.body
    delete updates.id
    const { data, error } = await supabase
      .from('voice_library').update(updates).eq('id', id).select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'id required' })
    // 软删除
    const { error } = await supabase
      .from('voice_library').update({ is_active: false }).eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.json({ success: true })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
