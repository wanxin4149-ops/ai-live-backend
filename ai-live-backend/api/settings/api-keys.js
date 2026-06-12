import { supabase } from '../../lib/supabase.js'
import { cors } from '../../lib/cors.js'

export default async function handler(req, res) {
  if (cors(req, res)) return

  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('api_settings').select('key_name, description, updated_at')
      // 不返回 key_value，安全起见只做存在性展示
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  if (req.method === 'PUT') {
    const { key_name, key_value } = req.body
    if (!key_name || !key_value) return res.status(400).json({ error: 'key_name and key_value required' })
    const { data, error } = await supabase
      .from('api_settings')
      .upsert({ key_name, key_value, updated_at: new Date().toISOString() }, { onConflict: 'key_name' })
      .select('key_name, description, updated_at').single()
    if (error) return res.status(500).json({ error: error.message })
    return res.json(data)
  }

  // 获取单个key的值（需要key_name）
  if (req.method === 'POST') {
    const { key_name } = req.body
    if (!key_name) return res.status(400).json({ error: 'key_name required' })
    const { data, error } = await supabase
      .from('api_settings').select('key_value').eq('key_name', key_name).single()
    if (error) return res.status(404).json({ error: error.message })
    return res.json({ key_value: data.key_value })
  }

  res.status(405).json({ error: 'Method not allowed' })
}
