'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { supabase, Tool } from '@/lib/supabase';

export default function AdminDashboardPage() {
  const { user, isLoaded } = useUser();
  const [pendingTools, setPendingTools] = useState<Tool[]>([]);
  const [allTools, setAllTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');

  useEffect(() => {
    loadTools();
  }, []);

  const loadTools = async () => {
    setLoading(true);
    
    // 獲取待審核工具
    const { data: pending } = await supabase
      .from('tools')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });
    
    // 獲取所有工具
    const { data: all } = await supabase
      .from('tools')
      .select('*')
      .order('created_at', { ascending: false });

    setPendingTools(pending || []);
    setAllTools(all || []);
    setLoading(false);
  };

  const handleApprove = async (toolId: string) => {
    const { error } = await supabase
      .from('tools')
      .update({ status: 'approved', approved_at: new Date().toISOString() })
      .eq('id', toolId);

    if (!error) {
      await loadTools();
    }
  };

  const handleReject = async (toolId: string) => {
    const { error } = await supabase
      .from('tools')
      .update({ status: 'rejected' })
      .eq('id', toolId);

    if (!error) {
      await loadTools();
    }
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

  const displayTools = activeTab === 'pending' ? pendingTools : allTools;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
              管理員
            </span>
            <Link href="/" className="text-gray-600 hover:text-gray-900">
              返回首頁
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">管理員後台</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">待審核</div>
            <div className="text-2xl font-bold text-yellow-600">{pendingTools.length}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">總工具</div>
            <div className="text-2xl font-bold">{allTools.length}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">已批准</div>
            <div className="text-2xl font-bold text-green-600">
              {allTools.filter(t => t.status === 'approved').length}
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-sm text-gray-500">總瀏覽</div>
            <div className="text-2xl font-bold">
              {allTools.reduce((sum, t) => sum + t.view_count, 0)}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'pending'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            待審核 ({pendingTools.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg font-medium ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            全部工具
          </button>
        </div>

        {/* Tools List */}
        <div className="bg-white rounded-lg shadow">
          {loading ? (
            <div className="p-8 text-center text-gray-500">載入中...</div>
          ) : displayTools.length > 0 ? (
            <div className="divide-y">
              {displayTools.map((tool) => (
                <div key={tool.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                        {tool.thumbnail_url ? (
                          <img src={tool.thumbnail_url} alt="" className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <span className="text-2xl">🛠️</span>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{tool.name}</h3>
                          {getStatusBadge(tool.status)}
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{tool.description}</p>
                        <div className="text-sm text-gray-500">
                          開發者：{tool.developer_name} · 
                          分類：{tool.category} · 
                          提交：{new Date(tool.created_at).toLocaleDateString('zh-HK')}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/tools/${tool.id}`}
                        target="_blank"
                        className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        預覽
                      </Link>
                      
                      {tool.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(tool.id)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                          >
                            批准
                          </button>
                          <button
                            onClick={() => handleReject(tool.id)}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                          >
                            拒絕
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="font-medium">{activeTab === 'pending' ? '暫時未有待審核工具' : '暫時未有工具'}</h3>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
