import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const { days = 7 } = req.query
  const since = new Date()
  since.setDate(since.getDate() - Number(days))
  const sinceISO = since.toISOString()

  const [
    { count: totalVideos },
    { count: totalImages },
    { count: totalSessions },
    { count: totalComments },
    { data: recentSessions },
    { data: voiceCount },
  ] = await Promise.all([
    supabase.from('text_to_video').select('*', { count: 'exact', head: true }),
    supabase.from('text_to_image').select('*', { count: 'exact', head: true }),
    supabase.from('live_sessions').select('*', { count: 'exact', head: true }),
    supabase.from('live_comments').select('*', { count: 'exact', head: true }),
    supabase.from('live_sessions').select('duration_s, peak_viewers, started_at')
      .gte('started_at', sinceISO).order('started_at', { ascending: false }).limit(30),
    supabase.from('voice_library').select('*', { count: 'exact', head: true }).eq('is_active', true),
  ])

  const totalDuration = (recentSessions || []).reduce((s, r) => s + (r.duration_s || 0), 0)
  const peakViewers   = Math.max(0, ...(recentSessions || []).map(r => r.peak_viewers || 0))

  return res.json({
    total_videos_generated: totalVideos || 0,
    total_images_generated: totalImages || 0,
    total_live_sessions:    totalSessions || 0,
    total_comments:         totalComments || 0,
    total_voice_clones:     voiceCount || 0,
    recent_live_duration_s: totalDuration,
    peak_viewers:           peakViewers,
    period_days:            Number(days),
    recent_sessions:        recentSessions || [],
  })
}
