import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  const { id } = req.query

  // GET /api/live/rooms          → 列出所有直播间
  // GET /api/live/rooms?id=1     → 获取单个直播间
  // POST /api/live/rooms         → 创建直播间
  // PUT /api/live/rooms?id=1     → 更新直播间
  // DELETE /api/live/rooms?id=1  → 删除直播间

  if (req.method === 'GET') {
    if (id) {
      const { data, error } = await supabase
        .from('live_rooms').select('*').eq('id', id).single()
      if (error) return res.status(404).json({ error: error.message })
      return res.json(data)
    }
    const { data, error } = await supabase
      .from('live_rooms').select('*').order('created_at', { ascending: false })
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'POST') {
    const { name, dh_id, bg_id, script, platforms, settings } = req.body
    const { data, error } = await supabase
      .from('live_rooms').insert({ name, dh_id, bg_id, script, platforms, settings })
      .select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data)
  }

  if (req.method === 'PUT') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const updates = req.body
    delete updates.id
    const { data, error } = await supabase
      .from('live_rooms').update(updates).eq('id', id).select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'DELETE') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const { error } = await supabase.from('live_rooms').delete().eq('id', id)
    if (error) return res.status(500).json({ error: error.message })
    return res.json({ success: true })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
