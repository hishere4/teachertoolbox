import { supabase } from './supabase';

// 獲取開發者工具統計
export async function getDeveloperStats(developerId: string) {
  // 獲取所有工具
  const { data: tools, error: toolsError } = await supabase
    .from('tools')
    .select('id, name, view_count, favorite_count, status, created_at')
    .eq('developer_id', developerId)
    .order('created_at', { ascending: false });

  if (toolsError) {
    console.error('Error fetching tools:', toolsError);
    return null;
  }

  // 計算統計數據
  const stats = {
    totalTools: tools?.length || 0,
    approvedTools: tools?.filter(t => t.status === 'approved').length || 0,
    pendingTools: tools?.filter(t => t.status === 'pending').length || 0,
    totalViews: tools?.reduce((sum, t) => sum + t.view_count, 0) || 0,
    totalFavorites: tools?.reduce((sum, t) => sum + t.favorite_count, 0) || 0,
    tools: tools || [],
  };

  return stats;
}

// 獲取工具趨勢（最近 30 日）
export async function getToolTrends(toolId: string) {
  // 呢個需要額外嘅每日統計表
  // 暫時返回模擬數據
  const days = 30;
  const trends = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    trends.push({
      date: date.toISOString().split('T')[0],
      views: Math.floor(Math.random() * 50) + 10,
      favorites: Math.floor(Math.random() * 5),
    });
  }
  
  return trends;
}

// 獲取熱門工具排行
export async function getTopTools(developerId: string, limit: number = 5) {
  const { data, error } = await supabase
    .from('tools')
    .select('id, name, view_count, favorite_count')
    .eq('developer_id', developerId)
    .eq('status', 'approved')
    .order('view_count', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching top tools:', error);
    return [];
  }

  return data || [];
}
