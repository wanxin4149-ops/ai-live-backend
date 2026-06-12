import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  const { id, status } = req.query

  if (req.method === 'GET') {
    if (id) {
      const { data, error } = await supabase
        .from('image_to_video').select('*').eq('id', id).single()
      if (error) return res.status(404).json({ error: error.message })
      return res.json(data)
    }
    let query = supabase.from('image_to_video').select('*')
      .order('created_at', { ascending: false }).limit(50)
    if (status) query = query.eq('status', status)
    const { data, error } = await query
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'POST') {
    const { image_url, motion, duration_s, quality, fps, ratio, voice_script, voice_type, video_url, status } = req.body
    if (!image_url) return res.status(400).json({ error: 'image_url required' })
    const { data, error } = await supabase
      .from('image_to_video')
      .insert({ image_url, motion, duration_s, quality, fps, ratio, voice_script, voice_type, video_url, status: status || 'done' })
      .select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data)
  }

  if (req.method === 'PUT') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const updates = req.body
    delete updates.id
    const { data, error } = await supabase
      .from('image_to_video').update(updates).eq('id', id).select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const { error } = await supabase.from('image_to_video').delete().eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.json({ success: true })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
