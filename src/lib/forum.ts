import { supabase } from './supabase';

export interface Topic {
  id: string;
  title: string;
  content: string;
  category: string;
  user_id: string;
  user_name: string;
  reply_count: number;
  view_count: number;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Reply {
  id: string;
  topic_id: string;
  content: string;
  user_id: string;
  user_name: string;
  created_at: string;
}

const categories = [
  { id: 'general', name: '綜合討論' },
  { id: 'teaching', name: '教學經驗' },
  { id: 'tools', name: '工具使用' },
  { id: 'resources', name: '資源分享' },
  { id: 'help', name: '求助問答' },
];

// 創建話題
export async function createTopic(topic: {
  title: string;
  content: string;
  category: string;
  userId: string;
  userName: string;
}) {
  const { data, error } = await supabase
    .from('forum_topics')
    .insert({
      title: topic.title,
      content: topic.content,
      category: topic.category,
      user_id: topic.userId,
      user_name: topic.userName,
      reply_count: 0,
      view_count: 0,
      is_pinned: false,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating topic:', error);
    return null;
  }

  return data;
}

// 獲取話題列表
export async function getTopics(category?: string): Promise<Topic[]> {
  let query = supabase
    .from('forum_topics')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false });

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching topics:', error);
    return [];
  }

  return data || [];
}

// 獲取單個話題
export async function getTopicById(id: string): Promise<Topic | null> {
  const { data, error } = await supabase
    .from('forum_topics')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching topic:', error);
    return null;
  }

  // 增加瀏覽數
  await supabase.rpc('increment_topic_views', { topic_id: id });

  return data;
}

// 發表回覆
export async function createReply(reply: {
  topicId: string;
  content: string;
  userId: string;
  userName: string;
}) {
  const { data, error } = await supabase
    .from('forum_replies')
    .insert({
      topic_id: reply.topicId,
      content: reply.content,
      user_id: reply.userId,
      user_name: reply.userName,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating reply:', error);
    return null;
  }

  // 更新話題回覆數
  await supabase.rpc('increment_topic_replies', { topic_id: reply.topicId });

  return data;
}

// 獲取話題回覆
export async function getTopicReplies(topicId: string): Promise<Reply[]> {
  const { data, error } = await supabase
    .from('forum_replies')
    .select('*')
    .eq('topic_id', topicId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching replies:', error);
    return [];
  }

  return data || [];
}

export { categories };
