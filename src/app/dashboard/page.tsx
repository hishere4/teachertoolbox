import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default async function DashboardPage() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">TeacherToolbox</h1>
          <nav className="flex gap-4">
            <a href="/tools" className="text-gray-600 hover:text-gray-900">瀏覽工具</a>
            <a href="/favorites" className="text-gray-600 hover:text-gray-900">我的收藏</a>
            <a href="/profile" className="text-gray-600 hover:text-gray-900">個人資料</a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold mb-6">歡迎回來！</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="font-semibold mb-4">快速操作</h3>
            <div className="space-y-2">
              <a 
                href="/tools" 
                className="block p-3 bg-blue-50 text-blue-700 rounded hover:bg-blue-100"
              >
                🔍 瀏覽所有工具
              </a>
              <a 
                href="/requests/new" 
                className="block p-3 bg-green-50 text-green-700 rounded hover:bg-green-100"
              >
                💡 提交工具需求
              </a>
            </div>
          </div>

          {/* Recent Tools */}
          <div className="bg-white p-6 rounded-lg shadow md:col-span-2">
            <h3 className="font-semibold mb-4">最新工具</h3>
            <p className="text-gray-500">暫時未有工具，請稍後再來查看！</p>
          </div>
        </div>
      </main>
    </div>
  );
}
