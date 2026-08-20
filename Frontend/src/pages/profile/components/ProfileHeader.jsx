import React from 'react';
import { Link } from 'react-router-dom';

export default function ProfileHeader({
  profile,
  postsCount,
  handleEditProfile
}) {
  return (
    <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200 shadow-sm">
      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="relative">
          <img 
            src={profile.user?.profilePic || "https://via.placeholder.com/150"} 
            alt={`${profile.user?.firstName}'s profile`}
            className="w-32 h-32 rounded-full border-4 border-blue-500 object-cover"
          />
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {profile.user?.firstName} {profile.user?.lastName}
              </h1>
            </div>
            
            {/* Update Profile Button (only show if it's user's own profile) */}
            {profile.isOwnProfile && (
              <button
                onClick={handleEditProfile}
                className="mt-4 md:mt-0 px-6 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Profile
              </button>
            )}
          </div>
          
          <div className="flex justify-center md:justify-start gap-6 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{profile.user?.postCount || postsCount}</div>
              <div className="text-gray-500 text-sm">Posts</div>
            </div>
            <Link to="/friends?tab=followers" className="text-center hover:text-blue-600 transition-colors">
              <div className="text-2xl font-bold text-gray-900">{profile.user?.followersCount || 0}</div>
              <div className="text-gray-500 text-sm">Followers</div>
            </Link>
            <Link to="/friends?tab=following" className="text-center hover:text-blue-600 transition-colors">
              <div className="text-2xl font-bold text-gray-900">{profile.user?.followingCount || 0}</div>
              <div className="text-gray-500 text-sm">Following</div>
            </Link>
          </div>
          
          {profile.user?.bio && (
            <p className="text-gray-600 mb-4">{profile.user.bio}</p>
          )}
        </div>
      </div>
    </div>
  );
}
