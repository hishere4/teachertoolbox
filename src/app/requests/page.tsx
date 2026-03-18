'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import { getToolRequests, ToolRequest, voteForRequest, unvoteRequest, hasVoted } from '@/lib/requests';

export default function RequestsPage() {
  const { user, isLoaded } = useUser();
  const [requests, setRequests] = useState<ToolRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [votedRequests, setVotedRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadRequests();
  }, []);

  useEffect(() => {
    if (user?.id) {
      checkVotedRequests();
    }
  }, [user?.id, requests]);

  const loadRequests = async () => {
    setLoading(true);
    const data = await getToolRequests();
    setRequests(data);
    setLoading(false);
  };

  const checkVotedRequests = async () => {
    if (!user?.id) return;
    
    const voted = new Set<string>();
    for (const request of requests) {
      const hasUserVoted = await hasVoted(request.id, user.id);
      if (hasUserVoted) {
        voted.add(request.id);
      }
    }
    setVotedRequests(voted);
  };

  const handleVote = async (requestId: string) => {
    if (!user?.id) return;

    if (votedRequests.has(requestId)) {
      const success = await unvoteRequest(requestId, user.id);
      if (success) {
        setVotedRequests(prev => {
          const newSet = new Set(prev);
          newSet.delete(requestId);
          return newSet;
        });
        setRequests(prev => prev.map(r => 
          r.id === requestId ? { ...r, vote_count: r.vote_count - 1 } : r
        ));
      }
    } else {
      const success = await voteForRequest(requestId, user.id);
      if (success) {
        setVotedRequests(prev => new Set(prev).add(requestId));
        setRequests(prev => prev.map(r => 
          r.id === requestId ? { ...r, vote_count: r.vote_count + 1 } : r
        ));
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      open: 'bg-blue-100 text-blue-700',
      under_review: 'bg-yellow-100 text-yellow-700',
      in_development: 'bg-purple-100 text-purple-700',
      completed: 'bg-green-100 text-green-700',
      declined: 'bg-gray-100 text-gray-700',
    };
    const labels = {
      open: '開放中',
      under_review: '審核中',
      in_development: '開發中',
      completed: '已完成',
      declined: '已拒絕',
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600">
            TeacherToolbox
          </Link>
          <div className="flex gap-4">
            <Link href="/tools" className="text-gray-600 hover:text-gray-900">
              瀏覽工具
            </Link>
            <Link href="/requests/new" className="text-blue-600 hover:text-blue-700">
              + 提交需求
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">工具需求</h1>
            <p className="text-gray-600">睇吓其他教師需要咩工具，為你認同嘅需求投票</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">載入中...</div>
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-lg">{request.title}</h3>
                      {getStatusBadge(request.status)}
                    </div>
                    
                    <p className="text-gray-600 mb-3">{request.description}</p>
                    
                    {request.use_case && (
                      <div className="bg-gray-50 p-3 rounded mb-3">
                        <div className="text-sm text-gray-500">使用場景：</div>
                        <div className="text-sm">{request.use_case}</div>
                      </div>
                    )}
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      {request.subjects?.map((subject) => (
                        <span key={subject} className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
                          {subject}
                        </span>
                      ))}
                    </div>
                    
                    <div className="text-sm text-gray-500">
                      提交者：{request.user_email} · 
                      {new Date(request.created_at).toLocaleDateString('zh-HK')}
                    </div>
                  </div>
                  
                  <div className="ml-6 flex flex-col items-center">
                    <button
                      onClick={() => handleVote(request.id)}
                      disabled={!user}
                      className={`flex flex-col items-center p-3 rounded-lg transition-colors ${
                        votedRequests.has(request.id)
                          ? 'bg-blue-100 text-blue-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      } ${!user ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <span className="text-2xl">{votedRequests.has(request.id) ? '▲' : '△'}</span>
                      <span className="font-bold">{request.vote_count}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg">
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-lg font-semibold mb-2">暫時未有需求</h3>
            <p className="text-gray-500 mb-4">成為第一個提交需求嘅教師！</p>
            <Link href="/requests/new" className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              提交需求
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
