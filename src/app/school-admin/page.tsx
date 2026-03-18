'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface SchoolMember {
  id: string;
  email: string;
  full_name: string;
  role: string;
  joined_at: string;
}

export default function SchoolAdminPage() {
  const { user, isLoaded } = useUser();
  const [members, setMembers] = useState<SchoolMember[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadMembers();
    }
  }, [user?.id]);

  const loadMembers = async () => {
    setLoading(true);
    // 這裡需要額外嘅 school_members 表
    // 暫時顯示模擬數據
    setMembers([
      {
        id: '1',
        email: 'teacher1@school.edu.hk',
        full_name: '陳老師',
        role: 'teacher',
        joined_at: '2024-01-15',
      },
      {
        id: '2',
        email: 'teacher2@school.edu.hk',
        full_name: '李老師',
        role: 'teacher',
        joined_at: '2024-02-20',
      },
    ]);
    setLoading(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    // 發送邀請郵件
    alert(`邀請已發送至 ${inviteEmail}`);
    setInviteEmail('');
  };

  if (!isLoaded) {
    return <div className="p-8">載入中...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
              學校管理員
            </span>
            <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
              返回儀表板
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">學校管理</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Invite Members */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="font-semibold mb-4">邀請成員</h2>
            
            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">教師郵箱</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="teacher@school.edu.hk"
                  required
                />
              </div>
              
              <button
                type="submit"
                className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                發送邀請
              </button>
            </form>
          </div>

          {/* School Stats */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="font-semibold mb-4">學校統計</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">成員數量</span>
                <span className="font-semibold">{members.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">活躍用戶</span>
                <span className="font-semibold">{members.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">已使用工具</span>
                <span className="font-semibold">12</span>
              </div>
            </div>
          </div>

          {/* Members List */}
          <div className="lg:col-span-3 bg-white rounded-lg shadow">
            <div className="p-4 border-b">
              <h2 className="font-semibold">成員列表</h2>
            </div>

            {loading ? (
              <div className="p-8 text-center">載入中...</div>
            ) : (
              <div className="divide-y">
                {members.map((member) => (
                  <div key={member.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                        {member.full_name[0]}
                      </div>
                      <div>
                        <div className="font-medium">{member.full_name}</div>
                        <div className="text-sm text-gray-500">{member.email}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {member.role === 'teacher' ? '教師' : '管理員'}
                      </span>
                      <span className="text-sm text-gray-500">
                        {new Date(member.joined_at).toLocaleDateString('zh-HK')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
