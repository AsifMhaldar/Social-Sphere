import React from 'react';
import PostCard from './PostCard';

export default function ProfilePosts({
  posts,
  postsLoading,
  refreshPosts,
  handleLike,
  likingPosts
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-900">
          Posts ({posts.length})
        </h2>
        <button 
          onClick={refreshPosts}
          disabled={postsLoading}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm disabled:opacity-50"
        >
          {postsLoading ? 'Refreshing...' : 'Refresh Posts'}
        </button>
      </div>
      
      {postsLoading ? (
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading posts...</p>
        </div>
      ) : posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📝</div>
          <h3 className="text-xl text-gray-600 mb-2">No posts yet</h3>
          <p className="text-gray-500">This user hasn't created any posts</p>
          <button 
            onClick={refreshPosts}
            className="mt-4 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
          >
            Check Again
          </button>
        </div>
      )}
    </div>
  );
}
