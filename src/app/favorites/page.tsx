'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { getUserFavorites } from '@/lib/favorites';
import { Tool } from '@/lib/supabase';

export default function FavoritesPage() {
  const { user, isLoaded } = useUser();
  const [favorites, setFavorites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadFavorites();
    }
  }, [user?.id]);

  const loadFavorites = async () => {
    if (!user?.id) return;
    setLoading(true);
    const data = await getUserFavorites(user.id);
    setFavorites(data);
    setLoading(false);
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <nav className="flex gap-4">
            <Link href="/tools" className="text-gray-600 hover:text-gray-900">
              瀏覽工具
            </Link>
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
              儀表板
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">我的收藏</h1>

        {loading ? (
          <div className="text-center py-12">載入中...</div>
        ) : favorites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((favorite) => {
              const tool: Tool = favorite.tool;
              return (
                <Link key={favorite.id} href={`/tools/${tool.id}`}>
                  <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6">
                    <div className="w-full h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                      {tool.thumbnail_url ? (
                        <img src={tool.thumbnail_url} alt={tool.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <div className="text-4xl">🛠️</div>
                      )}
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{tool.name}</h3>
                    <p className="text-gray-600 text-sm line-clamp-2">{tool.description}</p>
                    <div className="mt-4 text-sm text-gray-500">
                      收藏於 {new Date(favorite.created_at).toLocaleDateString('zh-HK')}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <div className="text-4xl mb-4">🤍</div>
            <h3 className="text-lg font-semibold mb-2">暫時未有收藏</h3>
            <p className="text-gray-500 mb-4">去瀏覽工具，收藏你喜歡嘅！</p>
            <Link href="/tools" className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              瀏覽工具
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
