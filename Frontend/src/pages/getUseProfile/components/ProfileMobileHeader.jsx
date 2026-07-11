import React from 'react';
import { ArrowLeft, MoreHorizontal, Send, Share2, Settings } from 'lucide-react';

export default function ProfileMobileHeader({
  profile,
  goBack,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  goToMessages
}) {
  return (
    <div className="lg:hidden sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          onClick={goBack}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-700" />
        </button>
        <h1 className="text-lg font-bold text-gray-800 truncate">
          {profile?.user?.firstName || 'Profile'}
        </h1>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <MoreHorizontal className="w-5 h-5 text-gray-700" />
        </button>
      </div>

      {isMobileMenuOpen && (
        <div className="absolute top-full right-4 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <button
            onClick={goToMessages}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="text-sm">Message</span>
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors">
            <Share2 className="w-4 h-4" />
            <span className="text-sm">Share Profile</span>
          </button>
          {profile?.isOwnProfile && (
            <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 transition-colors">
              <Settings className="w-4 h-4" />
              <span className="text-sm">Edit Profile</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
