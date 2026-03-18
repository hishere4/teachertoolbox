'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { isToolFavorited, favoriteTool, unfavoriteTool } from '@/lib/favorites';

interface FavoriteButtonProps {
  toolId: string;
  initialCount: number;
}

export default function FavoriteButton({ toolId, initialCount }: FavoriteButtonProps) {
  const { user, isLoaded } = useUser();
  const [isFavorited, setIsFavorited] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.id) {
      checkFavoriteStatus();
    }
  }, [user?.id, toolId]);

  const checkFavoriteStatus = async () => {
    if (!user?.id) return;
    const favorited = await isToolFavorited(user.id, toolId);
    setIsFavorited(favorited);
  };

  const handleToggle = async () => {
    if (!user?.id || loading) return;

    setLoading(true);
    
    if (isFavorited) {
      const success = await unfavoriteTool(user.id, toolId);
      if (success) {
        setIsFavorited(false);
        setCount(prev => prev - 1);
      }
    } else {
      const success = await favoriteTool(user.id, toolId);
      if (success) {
        setIsFavorited(true);
        setCount(prev => prev + 1);
      }
    }

    setLoading(false);
  };

  if (!isLoaded || !user) {
    return (
      <button className="flex items-center gap-1 px-3 py-1 text-gray-400 cursor-not-allowed">
        ❤️ {count}
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-1 px-3 py-1 rounded-full transition-colors ${
        isFavorited
          ? 'bg-red-100 text-red-600 hover:bg-red-200'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      } ${loading ? 'opacity-50' : ''}`}
    >
      {isFavorited ? '❤️' : '🤍'} {count}
    </button>
  );
}
