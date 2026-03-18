import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-blue-600">TeacherToolbox</h1>
          <div className="flex gap-4">
            <Link 
              href="/sign-in" 
              className="px-4 py-2 text-gray-600 hover:text-gray-900"
            >
              登入
            </Link>
            <Link 
              href="/sign-up" 
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              註冊
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            教師工具市集
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            匯集優質教育工具，助力教學創新。<br />
            無論你是教師定開發者，都可以喺呢度找到所需。
          </p>
          
          <div className="flex justify-center gap-4">
            <Link 
              href="/tools" 
              className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
            >
              瀏覽工具
            </Link>
            <Link 
              href="/sign-up" 
              className="px-8 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg font-semibold hover:bg-blue-50"
            >
              成為開發者
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl mb-4">📚</div>
            <h3 className="font-semibold text-lg mb-2">教師專區</h3>
            <p className="text-gray-600">發掘各種教學工具，提升課堂互動同教學效果。</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl mb-4">💻</div>
            <h3 className="font-semibold text-lg mb-2">開發者平台</div>
            <p className="text-gray-600">輕鬆上架你嘅教育工具，接觸全港教師用戶。</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl mb-4">💡</div>
            <h3 className="font-semibold text-lg mb-2">工具需求</h3>
            <p className="text-gray-600">有特定需求？提交工具建議，讓開發者為你實現。</p>
          </div>
        </div>
      </main>
    </div>
  );
}
