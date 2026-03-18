'use client';

import Link from 'next/link';
import { Tool } from '@/lib/supabase';

interface ToolCardProps {
  tool: Tool;
}

export default function ToolCard({ tool }: ToolCardProps) {
  return (
    <Link href={`/tools/${tool.id}`}>
      <div className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6 h-full flex flex-col">
        {/* Thumbnail */}
        <div className="w-full h-40 bg-gray-100 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
          {tool.thumbnail_url ? (
            <img 
              src={tool.thumbnail_url} 
              alt={tool.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-4xl">🛠️</div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">{tool.name}</h3>
            <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
              {tool.category}
            </span>
          </div>

          <p className="text-gray-600 text-sm line-clamp-2 mb-3">{tool.description}</p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {tool.subjects?.slice(0, 3).map((subject) => (
              <span 
                key={subject}
                className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600 rounded"
              >
                {subject}
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="text-sm text-gray-500">{tool.developer_name}</span>
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <span>👁️ {tool.view_count}</span>
            <span>❤️ {tool.favorite_count}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
