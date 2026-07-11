import React from 'react';

export default function PostCard({ post, handleLike, isLiking }) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200 hover:border-blue-300 transition-colors shadow-sm">
      {post.mediaUrl && (
        <div className="mb-3 rounded-lg overflow-hidden">
          {post.mediaType === 'image' ? (
            <img 
              src={post.mediaUrl} 
              alt="Post" 
              className="w-full h-48 object-cover"
            />
          ) : post.mediaType === 'video' ? (
            <video 
              src={post.mediaUrl}
              className="w-full h-48 object-cover"
              controls
            />
          ) : null}
        </div>
      )}
      
      <div className="mb-3">
        {post.caption && (
          <p className="text-gray-600 text-sm">
            {post.caption.length > 100 
              ? `${post.caption.substring(0, 100)}...` 
              : post.caption}
          </p>
        )}
      </div>
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => handleLike(post._id)}
            disabled={isLiking}
            className="flex items-center gap-1 hover:text-red-500 transition-colors"
            title={post.isLiked ? 'Unlike' : 'Like'}
          >
            {post.isLiked ? (
              <svg className="w-5 h-5 text-red-500 fill-current" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd"/>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            )}
            <span className={post.isLiked ? 'text-red-500' : ''}>
              {post.likesCount || 0}
            </span>
            {isLiking && (
              <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin ml-1"></div>
            )}
          </button>
          
          <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span>{post.commentsCount || 0}</span>
          </button>
        </div>
        <span className="text-gray-400">
          {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Unknown date'}
        </span>
      </div>
    </div>
  );
}
