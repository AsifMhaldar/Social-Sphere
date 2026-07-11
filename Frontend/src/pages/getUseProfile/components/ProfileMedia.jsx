import React from 'react';
import { Film } from 'lucide-react';

export default function ProfileMedia({ posts }) {
  const mediaPosts = posts.filter(post => post.mediaUrl);

  return (
    <div>
      <h2 className="text-lg lg:text-xl font-semibold text-gray-800 mb-4">
        Media
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {mediaPosts.map((post) => (
          <div 
            key={post._id}
            className="relative aspect-square rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-gray-200"
          >
            <img 
              src={post.mediaUrl} 
              alt="Media" 
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="absolute bottom-2 left-2 right-2 flex justify-between text-white text-xs">
                <span>{post.likesCount || 0} ❤️</span>
                <span>{post.commentsCount || 0} 💬</span>
              </div>
            </div>
            {post.mediaType === 'video' && (
              <div className="absolute top-2 right-2 bg-black/60 rounded-lg p-1.5">
                <Film className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
