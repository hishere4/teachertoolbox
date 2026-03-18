'use client';

import { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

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

export default function SubmitToolPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    longDescription: '',
    url: '',
    embedType: 'iframe' as 'iframe' | 'external',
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const { error: supabaseError } = await supabase.from('tools').insert({
        name: formData.name,
        description: formData.description,
        long_description: formData.longDescription,
        url: formData.url,
        embed_type: formData.embedType,
        category: formData.category,
        subjects: formData.subjects,
        grade_levels: formData.gradeLevels,
        developer_id: user?.id,
        developer_name: user?.fullName || user?.emailAddresses[0]?.emailAddress || '匿名',
        developer_email: user?.emailAddresses[0]?.emailAddress,
        status: 'pending',
      });

      if (supabaseError) throw supabaseError;

      setSuccess(true);
      setTimeout(() => {
        router.push('/developer/dashboard');
      }, 2000);
    } catch (err) {
      setError('提交失敗，請檢查資料後再試');
      console.error(err);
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
          <p className="text-gray-600">你嘅工具已提交審核，我哋會盡快處理。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <Link href="/developer/dashboard" className="text-gray-600 hover:text-gray-900">
            開發者儀表板
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">上架新工具</h1>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
          {/* Basic Info */}
          <div>
            <label className="block font-medium mb-2">工具名稱 *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例如：互動搶答器"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">簡短描述 *（50字內）</label>
            <textarea
              required
              maxLength={50}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="簡單描述工具用途"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">詳細介紹</label>
            <textarea
              value={formData.longDescription}
              onChange={(e) => setFormData({ ...formData, longDescription: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
              placeholder="詳細說明功能、使用方法等"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">工具網址 *</label>
            <input
              type="url"
              required
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://your-tool.com"
            />
          </div>

          <div>
            <label className="block font-medium mb-2">嵌入方式 *</label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="iframe"
                  checked={formData.embedType === 'iframe'}
                  onChange={(e) => setFormData({ ...formData, embedType: e.target.value as 'iframe' | 'external' })}
                  className="mr-2"
                />
                iframe 嵌入（工具喺平台內使用）
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="external"
                  checked={formData.embedType === 'external'}
                  onChange={(e) => setFormData({ ...formData, embedType: e.target.value as 'iframe' | 'external' })}
                  className="mr-2"
                />
                外部連結（跳轉到工具網站）
              </label>
            </div>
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
              href="/developer/dashboard"
              className="flex-1 py-3 text-center border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              取消
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? '提交中...' : '提交審核'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
