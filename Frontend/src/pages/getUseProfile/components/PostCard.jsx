import React from 'react';
import { Heart, MessageCircle, Loader, Film, Camera } from 'lucide-react';

export default function PostCard({ post, handleLike, isLiking }) {
  return (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-blue-500 transition-all group shadow-sm">
      {/* Post Image/Media */}
      {post.mediaUrl && (
        <div className="relative aspect-square overflow-hidden">
          {post.mediaType === 'image' ? (
            <img 
              src={post.mediaUrl} 
              alt="Post" 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : post.mediaType === 'video' ? (
            <video 
              src={post.mediaUrl}
              className="w-full h-full object-cover"
            />
          ) : null}
          
          {/* Media Type Badge */}
          <div className="absolute top-2 right-2 bg-black/60 rounded-lg p-1.5">
            {post.mediaType === 'video' ? (
              <Film className="w-4 h-4 text-white" />
            ) : (
              <Camera className="w-4 h-4 text-white" />
            )}
          </div>
        </div>
      )}
      
      <div className="p-3">
        {/* Caption */}
        {post.caption && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {post.caption}
          </p>
        )}
        
        {/* Post Stats */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Like Button */}
            <button 
              onClick={() => handleLike(post._id)}
              disabled={isLiking}
              className="flex items-center gap-1.5 text-gray-500 hover:text-red-500 transition-colors group"
            >
              {post.isLiked ? (
                <Heart className="w-4 h-4 lg:w-5 lg:h-5 fill-red-500 text-red-500" />
              ) : (
                <Heart className="w-4 h-4 lg:w-5 lg:h-5 group-hover:scale-110 transition-transform" />
              )}
              <span className={`text-xs lg:text-sm ${post.isLiked ? 'text-red-500' : ''}`}>
                {post.likesCount || 0}
              </span>
              {isLiking && (
                <Loader className="w-3 h-3 animate-spin ml-1" />
              )}
            </button>
            
            {/* Comment Button */}
            <button className="flex items-center gap-1.5 text-gray-500 hover:text-blue-500 transition-colors">
              <MessageCircle className="w-4 h-4 lg:w-5 lg:h-5" />
              <span className="text-xs lg:text-sm">{post.commentsCount || 0}</span>
            </button>
          </div>
          
          <span className="text-xs text-gray-400">
            {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ''}
          </span>
        </div>
      </div>
    </div>
  );
}
