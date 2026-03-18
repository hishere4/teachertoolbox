'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getTopics, categories, Topic } from '@/lib/forum';

export default function ForumPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopics();
  }, [selectedCategory]);

  const loadTopics = async () => {
    setLoading(true);
    const data = await getTopics(selectedCategory || undefined);
    setTopics(data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">TeacherToolbox</Link>
          <Link href="/forum/new" className="px-4 py-2 bg-blue-600 text-white rounded-lg">發表話題</Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">教師論壇</h1>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-4 py-2 rounded-full ${!selectedCategory ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full ${selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Topics List */}
        {loading ? (
          <div className="text-center py-12">載入中...</div>
        ) : (
          <div className="space-y-4">
            {topics.map((topic) => (
              <Link key={topic.id} href={`/forum/${topic.id}`}>
                <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div>
                      {topic.is_pinned && <span className="text-red-500 mr-2">📌</span>}
                      <h3 className="font-semibold text-lg">{topic.title}</h3>
                      <p className="text-gray-600 mt-1 line-clamp-2">{topic.content}</p>
                      <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                        <span>{topic.user_name}</span>
                        <span>💬 {topic.reply_count}</span>
                        <span>👁️ {topic.view_count}</span>
                        <span>{new Date(topic.created_at).toLocaleDateString('zh-HK')}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
