'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { supabase, Tool } from '@/lib/supabase';
import { getDeveloperStats, getTopTools } from '@/lib/stats';

export default function DeveloperDashboardPage() {
  const { user, isLoaded } = useUser();
  const [tools, setTools] = useState<Tool[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [topTools, setTopTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadData();
    }
  }, [user?.id]);

  const loadData = async () => {
    setLoading(true);
    
    // 獲取工具列表
    const { data, error } = await supabase
      .from('tools')
      .select('*')
      .eq('developer_id', user?.id)
      .order('created_at', { ascending: false });

    if (!error) {
      setTools(data || []);
    }

    // 獲取統計數據
    if (user?.id) {
      const devStats = await getDeveloperStats(user.id);
      setStats(devStats);

      const top = await getTopTools(user.id);
      setTopTools(top);
    }

    setLoading(false);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      archived: 'bg-gray-100 text-gray-700',
    };
    const labels = {
      pending: '待審核',
      approved: '已批准',
      rejected: '已拒絕',
      archived: '已下架',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  if (!isLoaded) {
    return <div className="p-8">載入中...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <div className="flex gap-4">
            <Link href="/tools" className="text-gray-600 hover:text-gray-900">
              瀏覽工具
            </Link>
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
              我的儀表板
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">開發者儀表板</h1>
            <p className="text-gray-600">管理你嘅工具</p>
          </div>
          <Link
            href="/developer/submit"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            + 上架新工具
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">總工具數</div>
            <div className="text-2xl font-bold">{stats?.totalTools || 0}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">已批准</div>
            <div className="text-2xl font-bold text-green-600">{stats?.approvedTools || 0}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">待審核</div>
            <div className="text-2xl font-bold text-yellow-600">{stats?.pendingTools || 0}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">總瀏覽</div>
            <div className="text-2xl font-bold">{stats?.totalViews || 0}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">總收藏</div>
            <div className="text-2xl font-bold text-red-600">{stats?.totalFavorites || 0}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tools List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 border-b">
                <h2 className="font-semibold">我的工具</h2>
              </div>

              {loading ? (
                <div className="p-8 text-center text-gray-500">載入中...</div>
              ) : tools.length > 0 ? (
                <div className="divide-y">
                  {tools.map((tool) => (
                    <div key={tool.id} className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          {tool.thumbnail_url ? (
                            <img src={tool.thumbnail_url} alt="" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <span>🛠️</span>
                          )}
                        </div>
                        <div>
                          <div className="font-medium">{tool.name}</div>
                          <div className="text-sm text-gray-500">
                            {tool.category} · 👁️ {tool.view_count} · ❤️ {tool.favorite_count}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {getStatusBadge(tool.status)}
                        <Link
                          href={`/tools/${tool.id}`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          查看
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <div className="text-4xl mb-4">📝</div>
                  <h3 className="font-medium mb-2">暫時未有工具</h3>
                  <p className="text-gray-500 mb-4">開始上架你嘅第一個工具！</p>
                  <Link
                    href="/developer/submit"
                    className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
003e
                    立即上架
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Top Tools */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="font-semibold mb-4">熱門工具 TOP 5</h2>
            
            {topTools.length > 0 ? (
              <div className="space-y-4">
                {topTools.map((tool, index) => (
                  <div key={tool.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium truncate">{tool.name}</div>
                      <div className="text-sm text-gray-500">👁️ {tool.view_count}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center">暫時未有數據</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
