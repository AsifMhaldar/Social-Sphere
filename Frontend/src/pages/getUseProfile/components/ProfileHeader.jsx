import React from 'react';
import { Loader, UserCheck, UserPlus, Send, Settings, UserMinus } from 'lucide-react';

export default function ProfileHeader({
  profile,
  postsCount,
  followLoading,
  handleFollow,
  handleCancelRequest,
  handleUnfollow,
  goToMessages
}) {
  return (
    <div className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-8 mb-6 border border-gray-200 shadow-sm">
      <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6 lg:gap-8">
        {/* Profile Image */}
        <div className="relative group">
          <div className="relative">
            <img 
              src={profile.user?.profilePic || "https://via.placeholder.com/150"} 
              alt={`${profile.user?.firstName}'s profile`}
              className="w-28 h-28 lg:w-36 lg:h-36 rounded-full border-4 border-blue-500 object-cover transition-transform group-hover:scale-105"
            />
            {profile.user?.isOnline && (
              <span className="absolute bottom-2 right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></span>
            )}
          </div>
        </div>
        
        <div className="flex-1 text-center lg:text-left w-full">
          {/* Name and Actions */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-800 mb-1">
                {profile.user?.firstName} {profile.user?.lastName}
              </h1>
              <p className="text-gray-500 text-sm">@{profile.user?.username || 'username'}</p>
            </div>
            
            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3">
              {!profile.isOwnProfile ? (
                <>
                  <button
                    onClick={
                      profile.user?.isFollowing
                        ? handleUnfollow
                        : profile.user?.followRequestPending
                        ? handleCancelRequest
                        : handleFollow
                    }
                    disabled={followLoading}
                    className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all transform hover:scale-105 disabled:opacity-50 ${
                      profile.user?.isFollowing
                        ? 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
                        : profile.user?.followRequestPending
                        ? 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-300'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/30'
                    }`}
                  >
                    {followLoading ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : profile.user?.isFollowing ? (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span className="hidden sm:inline">Following</span>
                      </>
                    ) : profile.user?.followRequestPending ? (
                      <>
                        <UserMinus className="w-4 h-4" />
                        <span className="hidden sm:inline">Requested</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span className="hidden sm:inline">Follow</span>
                      </>
                    )}
                  </button>
                  
                  <button
                    onClick={goToMessages}
                    className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all transform hover:scale-105"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Message</span>
                  </button>
                </>
              ) : (
                <button className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all transform hover:scale-105">
                  <Settings className="w-4 h-4" />
                  <span className="hidden sm:inline">Edit Profile</span>
                </button>
              )}
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex justify-center lg:justify-start gap-6 lg:gap-8 mb-4">
            <div className="text-center">
              <div className="text-xl lg:text-2xl font-bold text-gray-800">{profile.user?.postCount || postsCount}</div>
              <div className="text-gray-500 text-xs lg:text-sm">Posts</div>
            </div>
            <div className="text-center">
              <div className="text-xl lg:text-2xl font-bold text-gray-800">{profile.user?.followersCount || 0}</div>
              <div className="text-gray-500 text-xs lg:text-sm">Followers</div>
            </div>
            <div className="text-center">
              <div className="text-xl lg:text-2xl font-bold text-gray-800">{profile.user?.followingCount || 0}</div>
              <div className="text-gray-500 text-xs lg:text-sm">Following</div>
            </div>
          </div>
          
          {/* Bio */}
          {profile.user?.bio && (
            <p className="text-gray-600 text-sm lg:text-base max-w-2xl mx-auto lg:mx-0 mb-4">
              {profile.user.bio}
            </p>
          )}
          
          {/* Follow Status */}
          {profile.user?.isFollowing && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-200">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs lg:text-sm text-green-600">You follow this user</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
