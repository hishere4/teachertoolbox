import { supabase } from './supabase';

export interface Review {
  id: string;
  tool_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

// 提交評論
export async function submitReview(review: {
  toolId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
}) {
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      tool_id: review.toolId,
      user_id: review.userId,
      user_name: review.userName,
      rating: review.rating,
      comment: review.comment,
    })
    .select()
    .single();

  if (error) {
    console.error('Error submitting review:', error);
    return null;
  }

  // 更新工具平均評分
  await updateToolAverageRating(review.toolId);

  return data;
}

// 獲取工具評論
export async function getToolReviews(toolId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('tool_id', toolId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }

  return data || [];
}

// 檢查用戶是否已評論
export async function hasUserReviewed(toolId: string, userId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('reviews')
    .select('id')
    .eq('tool_id', toolId)
    .eq('user_id', userId)
    .single();

  if (error) return false;
  return !!data;
}

// 更新工具平均評分
async function updateToolAverageRating(toolId: string) {
  const { data } = await supabase
    .from('reviews')
    .select('rating')
    .eq('tool_id', toolId);

  if (data && data.length > 0) {
    const average = data.reduce((sum, r) => sum + r.rating, 0) / data.length;
    await supabase
      .from('tools')
      .update({ average_rating: Math.round(average * 10) / 10 })
      .eq('id', toolId);
  }
}

// 獲取工具評分統計
export async function getToolRatingStats(toolId: string) {
  const { data, error } = await supabase
    .from('reviews')
    .select('rating')
    .eq('tool_id', toolId);

  if (error || !data || data.length === 0) {
    return { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] };
  }

  const ratings = data.map(r => r.rating);
  const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
  const distribution = [1, 2, 3, 4, 5].map(
    star => ratings.filter(r => r === star).length
  );

  return {
    average: Math.round(average * 10) / 10,
    count: ratings.length,
    distribution,
  };
}
