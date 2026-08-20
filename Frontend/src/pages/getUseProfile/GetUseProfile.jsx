import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useUserProfile } from './hooks/useUserProfile';
import ProfileMobileHeader from './components/ProfileMobileHeader';
import ProfileHeader from './components/ProfileHeader';
import ProfileTabs from './components/ProfileTabs';
import ProfilePosts from './components/ProfilePosts';
import ProfileMedia from './components/ProfileMedia';

function GetUserProfile() {
  const {
    profile,
    posts,
    loading,
    postsLoading,
    error,
    followLoading,
    likingPosts,
    activeTab,
    setActiveTab,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    userId,
    fetchUserPosts,
    handleLike,
    handleFollow,
    handleCancelRequest,
    handleUnfollow,
    goToMessages,
    goBack,
  } = useUserProfile();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-6"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-10 h-10 bg-blue-500/20 rounded-full animate-pulse"></div>
            </div>
          </div>
          <p className="text-gray-600 text-lg font-medium">Loading profile...</p>
          <p className="text-gray-400 text-sm mt-2">Please wait a moment</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center border border-gray-200 shadow-lg">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⚠️</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Error Loading Profile</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={goBack}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-all transform hover:scale-105"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <ProfileMobileHeader
        profile={profile}
        goBack={goBack}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        goToMessages={goToMessages}
      />

      <div className="max-w-6xl mx-auto px-4 py-4 lg:py-8">
        {/* Back Button - Desktop */}
        <button
          onClick={goBack}
          className="hidden lg:flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>

        {profile && (
          <>
            {/* Profile Header */}
            <ProfileHeader
              profile={profile}
              postsCount={posts.length}
              followLoading={followLoading}
              handleFollow={handleFollow}
              handleCancelRequest={handleCancelRequest}
              handleUnfollow={handleUnfollow}
              goToMessages={goToMessages}
            />

            {/* Tabs */}
            <ProfileTabs activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Posts Section */}
            {activeTab === 'posts' && (
              <ProfilePosts
                posts={posts}
                postsLoading={postsLoading}
                fetchUserPosts={fetchUserPosts}
                userId={userId}
                handleLike={handleLike}
                likingPosts={likingPosts}
              />
            )}

            {/* Media Tab */}
            {activeTab === 'media' && (
              <ProfileMedia posts={posts} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default GetUserProfile;
