'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { submitToolRequest } from '@/lib/requests';

const categories = [
  { id: 'interactive', name: '互動教學' },
  { id: 'assessment', name: '評估測驗' },
  { id: 'productivity', name: '效率工具' },
  { id: 'content', name: '內容創作' },
  { id: 'management', name: '課堂管理' },
];

const subjects = [
  '中文', '英文', '數學', '科學', '歷史', '地理',
  '經濟', '公民', '體育', '音樂', '美術', '電腦'
];

const gradeLevels = [
  '幼稚園', '小一', '小二', '小三', '小四', '小五', '小六',
  '中一', '中二', '中三', '中四', '中五', '中六', '大學'
];

export default function SubmitRequestPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    useCase: '',
    category: '',
    subjects: [] as string[],
    gradeLevels: [] as string[],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isLoaded) {
    return <div className="p-8">載入中...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-semibold mb-4">請先登入</h1>
          <Link href="/sign-in" className="text-blue-600 hover:underline">
            前往登入
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const result = await submitToolRequest({
        title: formData.title,
        description: formData.description,
        useCase: formData.useCase,
        category: formData.category,
        subjects: formData.subjects,
        gradeLevels: formData.gradeLevels,
        userId: user.id,
        userEmail: user.emailAddresses[0]?.emailAddress || '',
      });

      if (result) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/requests');
        }, 2000);
      } else {
        setError('提交失敗，請稍後再試');
      }
    } catch (err) {
      setError('提交時發生錯誤');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubjectToggle = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects.includes(subject)
        ? prev.subjects.filter(s => s !== subject)
        : [...prev.subjects, subject]
    }));
  };

  const handleGradeToggle = (grade: string) => {
    setFormData(prev => ({
      ...prev,
      gradeLevels: prev.gradeLevels.includes(grade)
        ? prev.gradeLevels.filter(g => g !== grade)
        : [...prev.gradeLevels, grade]
    }));
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-bold mb-2">提交成功！</h2>
          <p className="text-gray-600">你嘅需求已提交，開發者會盡快查看。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <Link href="/requests" className="text-gray-600 hover:text-gray-900">
            查看所有需求
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">提交工具需求</h1>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          <div>
            <label className="block font-medium mb-2">需求標題 *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如：需要一個互動搶答器"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">詳細描述 *</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="描述你想要嘅功能..."
            />
          </div>

          <div>
            <label className="block font-medium mb-2">使用場景</label>
            <textarea
              value={formData.useCase}
              onChange={(e) => setFormData({ ...formData, useCase: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="例如：用喺數學課堂，讓學生搶答..."
            />
          </div>

          <div>
            <label className="block font-medium mb-2">分類 *</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">請選擇分類</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium mb-2">適用學科</label>
            <div className="flex flex-wrap gap-2">
              {subjects.map((subject) => (
                <button
                  key={subject}
                  type="button"
                  onClick={() => handleSubjectToggle(subject)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    formData.subjects.includes(subject)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-medium mb-2">適用年級</label>
            <div className="flex flex-wrap gap-2">
              {gradeLevels.map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => handleGradeToggle(grade)}
                  className={`px-3 py-1 rounded-full text-sm ${
                    formData.gradeLevels.includes(grade)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Link
              href="/requests"
              className="flex-1 py-3 text-center border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              取消
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? '提交中...' : '提交需求'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
