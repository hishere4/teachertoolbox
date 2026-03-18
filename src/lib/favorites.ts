import { supabase } from './supabase';

// 檢查是否已收藏
export async function isToolFavorited(userId: string, toolId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', userId)
    .eq('tool_id', toolId)
    .single();

  if (error) return false;
  return !!data;
}

// 收藏工具
export async function favoriteTool(userId: string, toolId: string): Promise<boolean> {
  const { error } = await supabase
    .from('favorites')
    .insert({ user_id: userId, tool_id: toolId });

  if (!error) {
    // 更新工具收藏數
    await supabase.rpc('increment_favorite_count', { tool_id: toolId });
  }

  return !error;
}

// 取消收藏
export async function unfavoriteTool(userId: string, toolId: string): Promise<boolean> {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('tool_id', toolId);

  if (!error) {
    // 更新工具收藏數
    await supabase.rpc('decrement_favorite_count', { tool_id: toolId });
  }

  return !error;
}

// 獲取用戶收藏列表
export async function getUserFavorites(userId: string) {
  const { data, error } = await supabase
    .from('favorites')
    .select(`
      id,
      created_at,
      tool:tool_id (*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching favorites:', error);
    return [];
  }

  return data || [];
}
