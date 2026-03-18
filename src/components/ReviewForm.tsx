'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { submitReview, hasUserReviewed } from '@/lib/reviews';

interface ReviewFormProps {
  toolId: string;
  onReviewSubmitted: () => void;
}

export default function ReviewForm({ toolId, onReviewSubmitted }: ReviewFormProps) {
  const { user, isLoaded } = useUser();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isLoaded) return null;
  if (!user) {
    return (
      <div className="bg-gray-50 p-4 rounded-lg text-center">
        <p className="text-gray-600">請<a href="/sign-in" className="text-blue-600">登入</a>後發表評論</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    const hasReviewed = await hasUserReviewed(toolId, user.id);
    if (hasReviewed) {
      setError('你已經評論過呢個工具');
      setIsSubmitting(false);
      return;
    }

    const result = await submitReview({
      toolId,
      userId: user.id,
      userName: user.fullName || user.emailAddresses[0]?.emailAddress || '匿名',
      rating,
      comment,
    });

    if (result) {
      setComment('');
      setRating(5);
      onReviewSubmitted();
    } else {
      setError('提交失敗，請稍後再試');
    }

    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
      <h3 className="font-semibold mb-4">發表評論</h3>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded mb-4">{error}</div>
      )}

      <div className="mb-4">
        <label className="block font-medium mb-2">評分</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-2xl ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block font-medium mb-2">評論</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
          rows={4}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="分享你嘅使用體驗..."
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? '提交中...' : '提交評論'}
      </button>
    </form>
  );
}
