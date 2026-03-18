import { supabase } from './supabase';

export interface ToolRequest {
  id: string;
  title: string;
  description: string;
  use_case: string;
  category: string;
  subjects: string[];
  grade_levels: string[];
  status: 'open' | 'under_review' | 'in_development' | 'completed' | 'declined';
  vote_count: number;
  user_id?: string;
  user_email: string;
  created_at: string;
}

// 提交工具需求
export async function submitToolRequest(request: {
  title: string;
  description: string;
  useCase: string;
  category: string;
  subjects: string[];
  gradeLevels: string[];
  userId?: string;
  userEmail: string;
}) {
  const { data, error } = await supabase
    .from('tool_requests')
    .insert({
      title: request.title,
      description: request.description,
      use_case: request.useCase,
      category: request.category,
      subjects: request.subjects,
      grade_levels: request.gradeLevels,
      user_id: request.userId,
      user_email: request.userEmail,
      status: 'open',
      vote_count: 0,
    })
    .select()
    .single();

  if (error) {
    console.error('Error submitting request:', error);
    return null;
  }

  return data;
}

// 獲取所有需求
export async function getToolRequests(status?: string): Promise<ToolRequest[]> {
  let query = supabase
    .from('tool_requests')
    .select('*')
    .order('vote_count', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching requests:', error);
    return [];
  }

  return data || [];
}

// 獲取單個需求
export async function getToolRequestById(id: string): Promise<ToolRequest | null> {
  const { data, error } = await supabase
    .from('tool_requests')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching request:', error);
    return null;
  }

  return data;
}

// 投票
export async function voteForRequest(requestId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('request_votes')
    .insert({
      request_id: requestId,
      user_id: userId,
    });

  if (!error) {
    // 更新投票數
    await supabase.rpc('increment_request_votes', { request_id: requestId });
    return true;
  }

  return false;
}

// 檢查是否已投票
export async function hasVoted(requestId: string, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('request_votes')
    .select('id')
    .eq('request_id', requestId)
    .eq('user_id', userId)
    .single();

  if (error) return false;
  return !!data;
}

// 取消投票
export async function unvoteRequest(requestId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('request_votes')
    .delete()
    .eq('request_id', requestId)
    .eq('user_id', userId);

  if (!error) {
    await supabase.rpc('decrement_request_votes', { request_id: requestId });
    return true;
  }

  return false;
}
