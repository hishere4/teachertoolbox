import { supabase } from './supabase';

// 記錄頁面瀏覽
export async function trackPageView(
  userId: string | null,
  page: string,
  referrer?: string
) {
  const { error } = await supabase.from('analytics_page_views').insert({
    user_id: userId,
    page,
    referrer,
    user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
  });

  if (error) {
    console.error('Error tracking page view:', error);
  }
}

// 記錄工具使用
export async function trackToolUsage(
  userId: string | null,
  toolId: string,
  action: 'view' | 'launch' | 'favorite'
) {
  const { error } = await supabase.from('analytics_tool_usage').insert({
    user_id: userId,
    tool_id: toolId,
    action,
  });

  if (error) {
    console.error('Error tracking tool usage:', error);
  }
}

// 獲取網站統計
export async function getSiteAnalytics(days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data: pageViews, error: pvError } = await supabase
    .from('analytics_page_views')
    .select('*')
    .gte('created_at', startDate.toISOString());

  const { data: toolUsage, error: tuError } = await supabase
    .from('analytics_tool_usage')
    .select('*')
    .gte('created_at', startDate.toISOString());

  if (pvError || tuError) {
    console.error('Error fetching analytics:', pvError || tuError);
    return null;
  }

  return {
    totalPageViews: pageViews?.length || 0,
    uniqueVisitors: new Set(pageViews?.map(pv => pv.user_id).filter(Boolean)).size,
    totalToolUsage: toolUsage?.length || 0,
    popularTools: getPopularTools(toolUsage || []),
    dailyStats: getDailyStats(pageViews || [], toolUsage || [], days),
  };
}

function getPopularTools(toolUsage: any[]) {
  const toolCounts: Record<string, number> = {};
  toolUsage.forEach((usage) => {
    toolCounts[usage.tool_id] = (toolCounts[usage.tool_id] || 0) + 1;
  });

  return Object.entries(toolCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([toolId, count]) => ({ toolId, count }));
}

function getDailyStats(pageViews: any[], toolUsage: any[], days: number) {
  const stats: Record<string, { pageViews: number; toolUsage: number }> = {};

  // 初始化所有日期
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    stats[dateStr] = { pageViews: 0, toolUsage: 0 };
  }

  // 統計頁面瀏覽
  pageViews.forEach((pv) => {
    const dateStr = pv.created_at.split('T')[0];
    if (stats[dateStr]) {
      stats[dateStr].pageViews++;
    }
  });

  // 統計工具使用
  toolUsage.forEach((tu) => {
    const dateStr = tu.created_at.split('T')[0];
    if (stats[dateStr]) {
      stats[dateStr].toolUsage++;
    }
  });

  return Object.entries(stats)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, data]) => ({ date, ...data }));
}
