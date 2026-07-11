import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useProfile } from './hooks/useProfile';
import Navbar from '../../Components/Navbar';
import ProfileHeader from './components/ProfileHeader';
import ProfilePosts from './components/ProfilePosts';

function Profile() {
  const navigate = useNavigate();
  const {
    profile,
    posts,
    loading,
    postsLoading,
    error,
    likingPosts,
    userId,
    handleLike,
    handleEditProfile,
    refreshPosts,
  } = useProfile();

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading profile...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600">{error}</p>
          <p className="text-gray-500 mt-2">User ID: {userId || "Not provided"}</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-4 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Use Navbar component */}
        <Navbar />
        
        {profile ? (
          <>
            {/* Profile Header */}
            <ProfileHeader
              profile={profile}
              postsCount={posts.length}
              handleEditProfile={handleEditProfile}
            />

            {/* Posts Section */}
            <ProfilePosts
              posts={posts}
              postsLoading={postsLoading}
              refreshPosts={refreshPosts}
              handleLike={handleLike}
              likingPosts={likingPosts}
            />
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">😕</div>
            <h3 className="text-xl text-gray-600 mb-2">No profile data</h3>
            <p className="text-gray-500">Unable to load profile information</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
