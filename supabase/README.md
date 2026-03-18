# Supabase 設定指南

## 步驟 1：註冊 Supabase 帳號
1. 前往 https://supabase.com
2. 用 GitHub 或 Email 註冊
3. 建立新 Project，名稱：`teachertoolbox`

## 步驟 2：建立資料庫
1. 進入 Project Dashboard
2. 左側選單：SQL Editor
3. 點擊 "New query"
4. 將 `supabase/schema.sql` 內容貼入
5. 點擊 "Run"

## 步驟 3：取得連線資訊
1. 左側選單：Project Settings → Database
2. 記錄以下資訊：
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (保密)

## 步驟 4：設定環境變數
喺項目根目錄建立 `.env.local` 檔案：

```
NEXT_PUBLIC_SUPABASE_URL=你的_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=你的_SERVICE_ROLE_KEY
```

## 步驟 5：安裝 Supabase 客戶端
```bash
npm install @supabase/supabase-js
```

## 資料表結構

| 資料表 | 用途 |
|-------|------|
| `tools` | 工具資訊 |
| `profiles` | 用戶資料 |
| `favorites` | 收藏記錄 |
| `tool_requests` | 工具需求 |
| `request_votes` | 需求投票 |
