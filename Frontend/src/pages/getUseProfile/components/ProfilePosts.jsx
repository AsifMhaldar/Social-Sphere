import React from 'react';
import { RefreshCw, Camera } from 'lucide-react';
import PostCard from './PostCard';

export default function ProfilePosts({
  posts,
  postsLoading,
  fetchUserPosts,
  userId,
  handleLike,
  likingPosts
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg lg:text-xl font-semibold text-gray-800">
          Posts ({posts.length})
        </h2>
        <button 
          onClick={() => fetchUserPosts(userId)}
          disabled={postsLoading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-sm font-medium transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${postsLoading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">{postsLoading ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>
      
      {postsLoading ? (
        <div className="text-center py-12">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="absolute inset-2 bg-blue-500/20 rounded-full animate-pulse"></div>
          </div>
          <p className="text-gray-500">Loading posts...</p>
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((post) => (
            <PostCard 
              key={post._id} 
              post={post} 
              handleLike={handleLike} 
              isLiking={likingPosts[post._id]} 
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Camera className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg lg:text-xl text-gray-700 mb-2">No posts yet</h3>
          <p className="text-gray-500 text-sm mb-6">This user hasn't created any posts</p>
          <button 
            onClick={() => fetchUserPosts(userId)}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all transform hover:scale-105"
          >
            Check Again
          </button>
        </div>
      )}
    </div>
  );
}
