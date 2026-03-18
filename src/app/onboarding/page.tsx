'use client';

import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function OnboardingPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [role, setRole] = useState<'teacher' | 'developer'>('teacher');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoaded) {
    return <div className="p-8">載入中...</div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 更新 Clerk user metadata
      await user?.update({
        unsafeMetadata: {
          role,
          onboardingComplete: true,
        },
      });

      // 重定向到 dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Error updating user:', error);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center mb-2">歡迎來到 TeacherToolbox</h1>
        <p className="text-gray-600 text-center mb-6">請選擇你嘅身份</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <label
              className={`p-4 border-2 rounded-lg cursor-pointer text-center transition-colors ${
                role === 'teacher'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                name="role"
                value="teacher"
                checked={role === 'teacher'}
                onChange={(e) => setRole(e.target.value as 'teacher' | 'developer')}
                className="sr-only"
              />
              <div className="text-3xl mb-2">📚</div>
              <div className="font-semibold">教師</div>
              <div className="text-sm text-gray-500">使用工具教學</div>
            </label>

            <label
              className={`p-4 border-2 rounded-lg cursor-pointer text-center transition-colors ${
                role === 'developer'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <input
                type="radio"
                name="role"
                value="developer"
                checked={role === 'developer'}
                onChange={(e) => setRole(e.target.value as 'teacher' | 'developer')}
                className="sr-only"
              />
              <div className="text-3xl mb-2">💻</div>
              <div className="font-semibold">開發者</div>
              <div className="text-sm text-gray-500">上架教育工具</div>
            </label>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? '設定中...' : '開始使用'}
          </button>
        </form>
      </div>
    </div>
  );
}
