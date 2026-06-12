-- ═══════════════════════════════════════════════════════
-- AI数字人直播平台 — Supabase 数据库初始化脚本
-- 在 Supabase 控制台 SQL Editor 中执行此文件
-- ═══════════════════════════════════════════════════════

-- ── 1. 直播间配置 ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS live_rooms (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT NOT NULL DEFAULT '直播间1',
  dh_id       TEXT DEFAULT 'xia',        -- 数字人ID
  bg_id       TEXT DEFAULT 'mall',       -- 背景ID
  script      TEXT DEFAULT '',           -- 直播脚本
  platforms   JSONB DEFAULT '[]',        -- 推流平台配置
  settings    JSONB DEFAULT '{}',        -- 其他设置
  status      TEXT DEFAULT 'offline',    -- offline/live/paused
  viewers     INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 2. 直播记录 ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS live_sessions (
  id          BIGSERIAL PRIMARY KEY,
  room_id     BIGINT REFERENCES live_rooms(id) ON DELETE CASCADE,
  started_at  TIMESTAMPTZ DEFAULT NOW(),
  ended_at    TIMESTAMPTZ,
  duration_s  INT DEFAULT 0,
  peak_viewers INT DEFAULT 0,
  total_comments INT DEFAULT 0,
  platform    TEXT DEFAULT '',
  notes       TEXT DEFAULT ''
);

-- ── 3. 弹幕/评论记录 ──────────────────────────────────
CREATE TABLE IF NOT EXISTS live_comments (
  id          BIGSERIAL PRIMARY KEY,
  session_id  BIGINT REFERENCES live_sessions(id) ON DELETE CASCADE,
  username    TEXT DEFAULT '观众',
  content     TEXT NOT NULL,
  ai_reply    TEXT DEFAULT '',
  platform    TEXT DEFAULT 'demo',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 4. 文生视频记录 ──────────────────────────────────
CREATE TABLE IF NOT EXISTS text_to_video (
  id          BIGSERIAL PRIMARY KEY,
  prompt      TEXT NOT NULL,
  dh_id       TEXT DEFAULT 'xia',
  bg_id       TEXT DEFAULT 'mall',
  voice_type  TEXT DEFAULT 'female1',
  video_url   TEXT DEFAULT '',
  thumbnail   TEXT DEFAULT '',
  duration_s  INT DEFAULT 0,
  status      TEXT DEFAULT 'pending',   -- pending/processing/done/error
  error_msg   TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 5. 图生视频记录 ──────────────────────────────────
CREATE TABLE IF NOT EXISTS image_to_video (
  id          BIGSERIAL PRIMARY KEY,
  image_url   TEXT NOT NULL,
  motion      TEXT DEFAULT '缓慢浮动',
  duration_s  INT DEFAULT 5,
  quality     TEXT DEFAULT '1080P',
  fps         INT DEFAULT 30,
  ratio       TEXT DEFAULT '9:16',
  voice_script TEXT DEFAULT '',
  voice_type  TEXT DEFAULT 'female1',
  video_url   TEXT DEFAULT '',
  status      TEXT DEFAULT 'pending',
  error_msg   TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 6. 文生图记录 ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS text_to_image (
  id          BIGSERIAL PRIMARY KEY,
  prompt      TEXT NOT NULL,
  style       TEXT DEFAULT 'realistic',
  ratio       TEXT DEFAULT '9:16',
  quality     TEXT DEFAULT 'standard',
  image_url   TEXT DEFAULT '',
  status      TEXT DEFAULT 'pending',
  error_msg   TEXT DEFAULT '',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 7. 声音克隆库 ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS voice_library (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  audio_url   TEXT NOT NULL,
  duration_s  FLOAT DEFAULT 0,
  tags        JSONB DEFAULT '[]',
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 8. 数字人配置 ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS digital_humans (
  id          BIGSERIAL PRIMARY KEY,
  dh_id       TEXT UNIQUE NOT NULL,      -- 'xia','haoran', etc.
  name        TEXT NOT NULL,
  avatar_url  TEXT DEFAULT '',
  style       TEXT DEFAULT 'default',
  settings    JSONB DEFAULT '{}',
  is_custom   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 9. 数据统计快照 ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS stats_snapshots (
  id          BIGSERIAL PRIMARY KEY,
  date        DATE NOT NULL DEFAULT CURRENT_DATE,
  total_live_sessions INT DEFAULT 0,
  total_live_duration_s BIGINT DEFAULT 0,
  total_videos_generated INT DEFAULT 0,
  total_images_generated INT DEFAULT 0,
  total_comments INT DEFAULT 0,
  peak_viewers INT DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 10. API密钥配置 ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS api_settings (
  id          BIGSERIAL PRIMARY KEY,
  key_name    TEXT UNIQUE NOT NULL,
  key_value   TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 插入默认API配置项
INSERT INTO api_settings (key_name, description) VALUES
  ('vg_api_key',       '文生视频API密钥'),
  ('i2v_api_key',      '图生视频API密钥'),
  ('t2i_api_key',      '文生图API密钥'),
  ('tts_api_key',      'TTS语音API密钥'),
  ('vc_api_key',       '声音克隆API密钥')
ON CONFLICT (key_name) DO NOTHING;

-- 插入默认数字人
INSERT INTO digital_humans (dh_id, name) VALUES
  ('xia',    '夏夏'),
  ('haoran', '浩然'),
  ('meimei', '美美'),
  ('xiaoai', '小爱')
ON CONFLICT (dh_id) DO NOTHING;

-- 插入默认直播间
INSERT INTO live_rooms (name) VALUES ('默认直播间')
ON CONFLICT DO NOTHING;

-- ── 自动更新 updated_at ──────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_live_rooms_updated
  BEFORE UPDATE ON live_rooms
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Row Level Security（开发阶段先关闭）──────────────────
ALTER TABLE live_rooms       DISABLE ROW LEVEL SECURITY;
ALTER TABLE live_sessions    DISABLE ROW LEVEL SECURITY;
ALTER TABLE live_comments    DISABLE ROW LEVEL SECURITY;
ALTER TABLE text_to_video    DISABLE ROW LEVEL SECURITY;
ALTER TABLE image_to_video   DISABLE ROW LEVEL SECURITY;
ALTER TABLE text_to_image    DISABLE ROW LEVEL SECURITY;
ALTER TABLE voice_library    DISABLE ROW LEVEL SECURITY;
ALTER TABLE digital_humans   DISABLE ROW LEVEL SECURITY;
ALTER TABLE stats_snapshots  DISABLE ROW LEVEL SECURITY;
ALTER TABLE api_settings     DISABLE ROW LEVEL SECURITY;
