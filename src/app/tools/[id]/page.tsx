'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getToolById, incrementViewCount, Tool } from '@/lib/supabase';
import FavoriteButton from '@/components/FavoriteButton';

export default function ToolDetailPage() {
  const params = useParams();
  const [tool, setTool] = useState<Tool | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      loadTool(params.id as string);
    }
  }, [params.id]);

  const loadTool = async (id: string) => {
    setLoading(true);
    const data = await getToolById(id);
    if (data) {
      setTool(data);
      // 增加瀏覽次數
      await incrementViewCount(id);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">載入中...</div>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">😕</div>
          <h1 className="text-xl font-semibold mb-2">找不到工具</h1>
          <Link href="/tools" className="text-blue-600 hover:underline">
            返回工具列表
          </Link>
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
          <Link href="/tools" className="text-gray-600 hover:text-gray-900">
            ← 返回工具列表
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Tool Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              {/* Thumbnail */}
              <div className="w-full h-48 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                {tool.thumbnail_url ? (
                  <img 
                    src={tool.thumbnail_url} 
                    alt={tool.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="text-6xl">🛠️</div>
                )}
              </div>

              <h1 className="text-2xl font-bold mb-2">{tool.name}</h1>
              
              <div className="flex items-center gap-2 mb-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                  {tool.category}
                </span>
              </div>

              <p className="text-gray-600 mb-4">{tool.description}</p>

              {/* Developer */}
              <div className="border-t pt-4 mb-4">
                <div className="text-sm text-gray-500 mb-1">開發者</div>
                <div className="font-medium">{tool.developer_name}</div>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 border-t pt-4">
                <span>👁️ {tool.view_count} 瀏覽</span>
                <FavoriteButton toolId={tool.id} initialCount={tool.favorite_count} />
              </div>

              {/* Launch Button */}
              <a
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full mt-6 py-3 bg-blue-600 text-white text-center rounded-lg font-semibold hover:bg-blue-700"
              >
                {tool.embed_type === 'iframe' ? '啟動工具' : '前往工具網站'} →
              </a>
            </div>
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4">詳細介紹</h2>
              <p className="text-gray-700 whitespace-pre-wrap">
                {tool.long_description || tool.description}
              </p>
            </div>

            {/* Subjects */}
            {tool.subjects && tool.subjects.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4">適用學科</h2>
                <div className="flex flex-wrap gap-2">
                  {tool.subjects.map((subject) => (
                    <span 
                      key={subject}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {subject}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Grade Levels */}
            {tool.grade_levels && tool.grade_levels.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-4">適用年級</h2>
                <div className="flex flex-wrap gap-2">
                  {tool.grade_levels.map((grade) => (
                    <span 
                      key={grade}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                    >
                      {grade}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
