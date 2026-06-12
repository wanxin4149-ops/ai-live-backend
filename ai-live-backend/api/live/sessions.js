import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  const { id, room_id } = req.query

  if (req.method === 'GET') {
    if (id) {
      const { data, error } = await supabase
        .from('live_sessions').select('*, live_comments(count)').eq('id', id).single()
      if (error) return res.status(404).json({ error: error.message })
      return res.json(data)
    }
    let query = supabase.from('live_sessions').select('*').order('started_at', { ascending: false })
    if (room_id) query = query.eq('room_id', room_id)
    const { data, error } = await query
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  // POST → 开始一个新直播场次
  if (req.method === 'POST') {
    const { room_id, platform } = req.body
    if (!room_id) return res.status(400).json({ error: 'room_id required' })
    // 更新直播间状态为 live
    await supabase.from('live_rooms').update({ status: 'live' }).eq('id', room_id)
    const { data, error } = await supabase
      .from('live_sessions').insert({ room_id, platform }).select().single()
    if (error) return res.status(500).json({ error: error.message })
    return res.status(201).json(data)
  }

  // PUT → 结束直播场次
  if (req.method === 'PUT') {
    if (!id) return res.status(400).json({ error: 'id required' })
    const { ended_at, duration_s, peak_viewers, total_comments, notes } = req.body
    const updates = {
      ended_at: ended_at || new Date().toISOString(),
      duration_s, peak_viewers, total_comments, notes
    }
    const { data, error } = await supabase
      .from('live_sessions').update(updates).eq('id', id).select().single()
    if (error) return res.status(500).json({ error: error.message })
    // 更新直播间状态为 offline
    if (data?.room_id) {
      await supabase.from('live_rooms').update({ status: 'offline' }).eq('id', data.room_id)
    }
    return res.json(data)
  }

  res.status(405).json({ error: 'Method not allowed' })
}
