import React from 'react';
import { Image as ImageIcon, Film } from 'lucide-react';

export default function ProfileTabs({ activeTab, setActiveTab }) {
  return (
    <div className="flex border-b border-gray-200 mb-6">
      <button
        onClick={() => setActiveTab('posts')}
        className={`flex-1 lg:flex-none px-6 py-3 font-medium text-sm lg:text-base transition-all relative ${
          activeTab === 'posts'
            ? 'text-blue-600'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <div className="flex items-center justify-center gap-2">
          <ImageIcon className="w-4 h-4" />
          <span>Posts</span>
        </div>
        {activeTab === 'posts' && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
        )}
      </button>
      
      <button
        onClick={() => setActiveTab('media')}
        className={`flex-1 lg:flex-none px-6 py-3 font-medium text-sm lg:text-base transition-all relative ${
          activeTab === 'media'
            ? 'text-blue-600'
            : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        <div className="flex items-center justify-center gap-2">
          <Film className="w-4 h-4" />
          <span>Media</span>
        </div>
        {activeTab === 'media' && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>
        )}
      </button>
    </div>
  );
}
