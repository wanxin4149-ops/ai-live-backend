# AI数字人直播平台 — 后端部署指南

## 目录结构

```
ai-live-backend/
├── api/
│   ├── health.js                  # 健康检查
│   ├── live/
│   │   ├── rooms.js               # 直播间管理
│   │   ├── sessions.js            # 直播场次记录
│   │   └── comments.js            # 弹幕/评论
│   ├── video/
│   │   ├── text-to-video.js       # 文生视频记录
│   │   └── image-to-video.js      # 图生视频记录
│   ├── image/
│   │   └── text-to-image.js       # 文生图记录
│   ├── voice/
│   │   └── library.js             # 声音克隆库
│   ├── stats/
│   │   └── index.js               # 数据统计
│   └── settings/
│       └── api-keys.js            # API密钥管理
├── lib/
│   ├── supabase.js                # 数据库客户端
│   └── cors.js                    # CORS处理
├── supabase/
│   └── schema.sql                 # 数据库初始化SQL
├── package.json
├── vercel.json
└── README.md
```

---

## 第一步：创建 Supabase 数据库（免费）

1. 访问 https://supabase.com → 注册/登录
2. 点击 **New Project**，填写项目名称（如 `ai-live-platform`）
3. 选择免费套餐，选择距离最近的区域（推荐 Singapore）
4. 等待项目创建完成（约1分钟）
5. 进入 **SQL Editor**（左侧菜单）
6. 点击 **New Query**，粘贴 `supabase/schema.sql` 的全部内容
7. 点击 **Run** 执行，所有表会自动创建
8. 记录以下两个值（**Settings → API**）：
   - `Project URL`：形如 `https://xxxx.supabase.co`
   - `service_role key`（不是 anon key）

---

## 第二步：部署到 Vercel（免费）

### 方式A：GitHub（推荐）

1. 把 `ai-live-backend` 文件夹上传到 GitHub 仓库
2. 访问 https://vercel.com → 注册/登录（可用 GitHub 账号）
3. 点击 **Add New Project** → 选择你的仓库 → Import
4. 在 **Environment Variables** 中添加：
   ```
   SUPABASE_URL         = https://xxxx.supabase.co
   SUPABASE_SERVICE_KEY = eyJhbGci...（service_role key）
   ```
5. 点击 **Deploy**，等待约30秒完成
6. 记录部署地址：形如 `https://ai-live-backend-xxx.vercel.app`

### 方式B：Vercel CLI

```bash
npm i -g vercel
cd ai-live-backend
vercel
# 按提示登录并部署
vercel env add SUPABASE_URL
vercel env add SUPABASE_SERVICE_KEY
vercel --prod
```

---

## 第三步：连接前端

打开 `AI数字人直播平台_with_backend.html`，在 `<head>` 或第一个 `<script>` 前添加：

```html
<script>
  window.AI_LIVE_API_BASE = 'https://你的项目.vercel.app'
</script>
```

或者直接修改 HTML 文件里这一行：
```js
const API_BASE = window.AI_LIVE_API_BASE || 'https://your-project.vercel.app'
```
把 `https://your-project.vercel.app` 改为你的实际 Vercel 地址。

---

## API 接口一览

| 方法 | 路径 | 功能 |
|------|------|------|
| GET  | /api/health | 检查数据库连接 |
| GET/POST/PUT/DELETE | /api/live/rooms | 直播间管理 |
| GET/POST/PUT | /api/live/sessions | 直播场次 |
| GET/POST | /api/live/comments | 弹幕记录 |
| GET/POST/PUT/DELETE | /api/video/text-to-video | 文生视频 |
| GET/POST/PUT/DELETE | /api/video/image-to-video | 图生视频 |
| GET/POST/DELETE | /api/image/text-to-image | 文生图 |
| GET/POST/PUT/DELETE | /api/voice/library | 声音克隆库 |
| GET | /api/stats | 数据统计 |
| GET/POST/PUT | /api/settings/api-keys | API密钥 |

---

## 已自动接入的功能

| 功能 | 自动触发时机 | 存储内容 |
|------|-------------|---------|
| 直播场次 | 点击「开始/停止直播」 | 开始时间、结束时间、时长 |
| 弹幕记录 | AI回复弹幕时 | 用户名、内容、AI回复 |
| 文生视频 | 视频生成完成时 | 提示词、数字人、视频URL |
| 图生视频 | 同步到直播间时 | 图片URL、运动类型、视频URL |
| 声音克隆 | 保存声音库时 | 声音名称、音频URL |
| API密钥 | 点击保存密钥时 | 密钥加密存储 |

---

## 验证部署成功

部署完成后，浏览器访问：
```
https://你的项目.vercel.app/api/health
```
应该返回：
```json
{"status": "ok", "db": "connected", "time": "2024-..."}
```

---

## 免费套餐限制说明

**Supabase 免费套餐：**
- 数据库 500MB
- 50,000 行数据
- 带宽 2GB/月
- 完全足够演示和小规模使用

**Vercel 免费套餐：**
- 每月 100GB 带宽
- 无服务器函数 100GB-h
- 自动 HTTPS + CDN
- 完全足够

---

## 常见问题

**Q: 部署后前端报 CORS 错误？**
A: `vercel.json` 已配置 CORS，确保 API_BASE 地址正确（不要末尾斜杠）

**Q: 数据没有写入数据库？**
A: 打开浏览器控制台查看 `[API]` 开头的日志，检查 Vercel 环境变量是否正确配置

**Q: Supabase service_role key 安全吗？**
A: 在 Vercel 环境变量中是安全的，不会暴露给前端。不要把它写进 HTML 文件
