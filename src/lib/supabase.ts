// Supabase 客戶端
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

// 工具類型
export interface Tool {
  id: string;
  name: string;
  description: string;
  long_description?: string;
  url: string;
  embed_type: 'iframe' | 'external';
  category: string;
  subjects: string[];
  grade_levels: string[];
  thumbnail_url?: string;
  developer_name: string;
  status: 'pending' | 'approved' | 'rejected' | 'archived';
  view_count: number;
  favorite_count: number;
  created_at: string;
}

// 獲取已批准嘅工具
export async function getApprovedTools(): Promise<Tool[]> {
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching tools:', error);
    return [];
  }

  return data || [];
}

// 按分類篩選工具
export async function getToolsByCategory(category: string): Promise<Tool[]> {
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .eq('status', 'approved')
    .eq('category', category)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching tools by category:', error);
    return [];
  }

  return data || [];
}

// 搜尋工具
export async function searchTools(query: string): Promise<Tool[]> {
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .eq('status', 'approved')
    .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error searching tools:', error);
    return [];
  }

  return data || [];
}

// 獲取單個工具
export async function getToolById(id: string): Promise<Tool | null> {
  const { data, error } = await supabase
    .from('tools')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching tool:', error);
    return null;
  }

  return data;
}

// 增加瀏覽次數
export async function incrementViewCount(id: string): Promise<void> {
  await supabase.rpc('increment_tool_views', { tool_id: id });
}
