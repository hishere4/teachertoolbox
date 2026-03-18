-- TeacherToolbox 數據庫結構
-- 執行順序：由上到落

-- ============================================
-- 1. 工具表 (Tools)
-- ============================================
CREATE TABLE tools (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  long_description TEXT,
  
  -- 連結設定
  url VARCHAR(500) NOT NULL,
  embed_type VARCHAR(20) DEFAULT 'iframe' CHECK (embed_type IN ('iframe', 'external')),
  
  -- 分類
  category VARCHAR(100) NOT NULL,
  subjects TEXT[], -- 學科陣列
  grade_levels TEXT[], -- 年級陣列
  
  -- 媒體
  thumbnail_url VARCHAR(500),
  screenshots TEXT[], -- 截圖陣列
  
  -- 開發者資訊
  developer_id UUID NOT NULL,
  developer_name VARCHAR(255) NOT NULL,
  developer_email VARCHAR(255),
  
  -- 狀態
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'archived')),
  
  -- 統計
  view_count INTEGER DEFAULT 0,
  click_count INTEGER DEFAULT 0,
  favorite_count INTEGER DEFAULT 0,
  
  -- 時間戳
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_at TIMESTAMP WITH TIME ZONE
);

-- 索引
CREATE INDEX idx_tools_status ON tools(status);
CREATE INDEX idx_tools_category ON tools(category);
CREATE INDEX idx_tools_developer ON tools(developer_id);
CREATE INDEX idx_tools_created ON tools(created_at DESC);

-- ============================================
-- 2. 用戶資料表 (Profiles)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- 基本資料
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  avatar_url VARCHAR(500),
  
  -- 角色
  role VARCHAR(20) DEFAULT 'teacher' CHECK (role IN ('teacher', 'developer', 'admin')),
  
  -- 教師資料
  school_name VARCHAR(255),
  subjects TEXT[],
  grade_levels TEXT[],
  
  -- 開發者資料
  developer_bio TEXT,
  developer_website VARCHAR(500),
  
  -- 時間戳
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);

-- ============================================
-- 3. 收藏表 (Favorites)
-- ============================================
CREATE TABLE favorites (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- 防止重複收藏
  UNIQUE(user_id, tool_id)
);

-- 索引
CREATE INDEX idx_favorites_user ON favorites(user_id);
CREATE INDEX idx_favorites_tool ON favorites(tool_id);

-- ============================================
-- 4. 工具需求表 (Tool Requests)
-- ============================================
CREATE TABLE tool_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  
  -- 提交者
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  user_email VARCHAR(255) NOT NULL,
  
  -- 需求內容
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  use_case TEXT,
  
  -- 分類
  category VARCHAR(100),
  subjects TEXT[],
  grade_levels TEXT[],
  
  -- 狀態
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'in_development', 'completed', 'declined')),
  
  -- 投票
  vote_count INTEGER DEFAULT 0,
  
  -- 時間戳
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引
CREATE INDEX idx_tool_requests_status ON tool_requests(status);
CREATE INDEX idx_tool_requests_user ON tool_requests(user_id);

-- ============================================
-- 5. 需求投票表 (Request Votes)
-- ============================================
CREATE TABLE request_votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  request_id UUID NOT NULL REFERENCES tool_requests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- 防止重複投票
  UNIQUE(request_id, user_id)
);

-- ============================================
-- Row Level Security (RLS) 設定
-- ============================================

-- Tools: 所有人可睇 approved，開發者可管理自己嘅
ALTER TABLE tools ENABLE ROW LEVEL SECURITY;

CREATE POLICY "所有人可睇已批准工具" ON tools
  FOR SELECT USING (status = 'approved');

CREATE POLICY "開發者可管理自己工具" ON tools
  FOR ALL USING (developer_id = auth.uid())
  WITH CHECK (developer_id = auth.uid());

CREATE POLICY "管理員可管理所有工具" ON tools
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Profiles: 自己可睇自己，admin 可睇全部
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用戶可睇自己資料" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "用戶可更新自己資料" ON profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "管理員可管理所有用戶" ON profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Favorites: 自己管理自己嘅收藏
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用戶可管理自己收藏" ON favorites
  FOR ALL USING (user_id = auth.uid());

-- Tool Requests: 所有人可睇，登入用戶可提交
ALTER TABLE tool_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "所有人可睇需求" ON tool_requests
  FOR SELECT USING (true);

CREATE POLICY "登入用戶可提交需求" ON tool_requests
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "管理員可更新需求" ON tool_requests
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- 觸發器：自動更新 updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tools_updated_at BEFORE UPDATE ON tools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tool_requests_updated_at BEFORE UPDATE ON tool_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
