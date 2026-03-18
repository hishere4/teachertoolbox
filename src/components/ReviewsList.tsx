'use client';

import { useEffect, useState } from 'react';
import { getToolReviews, getToolRatingStats, Review } from '@/lib/reviews';

interface ReviewsListProps {
  toolId: string;
  refreshTrigger?: number;
}

export default function ReviewsList({ toolId, refreshTrigger = 0 }: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [toolId, refreshTrigger]);

  const loadReviews = async () => {
    setLoading(true);
    const [reviewsData, statsData] = await Promise.all([
      getToolReviews(toolId),
      getToolRatingStats(toolId),
    ]);
    setReviews(reviewsData);
    setStats(statsData);
    setLoading(false);
  };

  if (loading) {
    return <div className="py-4">載入評論中...</div>;
  }

  if (reviews.length === 0) {
    return (
      <div className="bg-gray-50 p-6 rounded-lg text-center">
        <p className="text-gray-500">暫時未有評論，成為第一個評論嘅用戶！</p>
      </div>
    );
  }

  return (
    <div>
      {/* Rating Summary */}
      {stats && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">{stats.average}</div>
              <div className="text-yellow-400 text-xl">{'★'.repeat(Math.round(stats.average))}</div>
              <div className="text-sm text-gray-500">{stats.count} 個評論</div>
            </div>
            
            <div className="flex-1">
              {[5, 4, 3, 2, 1].map((star, index) => (
                <div key={star} className="flex items-center gap-2">
                  <span className="text-sm w-8">{star}★</span>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 rounded-full"
                      style={{
                        width: stats.count > 0
                          ? `${(stats.distribution[4 - index] / stats.count) * 100}%`
                          : '0%'
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-500 w-8">{stats.distribution[4 - index]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white rounded-lg shadow p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                  {review.user_name[0]}
                </div>
                <span className="font-medium">{review.user_name}</span>
              </div>
              <div className="text-yellow-400">{'★'.repeat(review.rating)}</div>
            </div>
            <p className="text-gray-700">{review.comment}</p>
            <div className="text-sm text-gray-500 mt-2">
              {new Date(review.created_at).toLocaleDateString('zh-HK')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
