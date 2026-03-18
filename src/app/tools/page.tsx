'use client';

import { useEffect, useState } from 'react';
import { getApprovedTools, getToolsByCategory, searchTools, Tool } from '@/lib/supabase';
import ToolCard from '@/components/ToolCard';
import SearchFilter from '@/components/SearchFilter';
import Link from 'next/link';

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    loadTools();
  }, []);

  const loadTools = async () => {
    setLoading(true);
    const data = await getApprovedTools();
    setTools(data);
    setLoading(false);
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    if (query.trim()) {
      const data = await searchTools(query);
      setTools(data);
    } else {
      await loadTools();
    }
    setLoading(false);
  };

  const handleCategoryChange = async (category: string) => {
    setSelectedCategory(category);
    setLoading(true);
    if (category === 'all') {
      await loadTools();
    } else {
      const data = await getToolsByCategory(category);
      setTools(data);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <nav className="flex gap-4">
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
              儀表板
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">瀏覽工具</h1>
          <p className="text-gray-600">發掘各種教育工具，提升教學效果</p>
        </div>

        {/* Search & Filter */}
        <SearchFilter 
          onSearch={handleSearch}
          onCategoryChange={handleCategoryChange}
          selectedCategory={selectedCategory}
        />

        {/* Tools Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-gray-500">載入中...</div>
          </div>
        ) : tools.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <div className="text-4xl mb-4">🔍</div>
            <h3 className="text-lg font-semibold mb-2">暫時未有工具</h3>
            <p className="text-gray-500">
              {selectedCategory === 'all' 
                ? '暫時未有已批准嘅工具，請稍後再來查看！' 
                : '呢個分類暫時未有工具，試下其他分類？'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
