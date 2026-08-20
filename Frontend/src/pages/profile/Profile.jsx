import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useProfile } from './hooks/useProfile';
import Sidebar from '../home/components/Sidebar';
import BottomNav from '../home/components/BottomNav';
import { buildNavItems, buildBottomNavItems } from '../home/navItems';
import ProfileHeader from './components/ProfileHeader';
import ProfileEditForm from './components/ProfileEditForm';
import ProfilePosts from './components/ProfilePosts';

function Profile() {
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const {
    profile,
    posts,
    loading,
    postsLoading,
    error,
    likingPosts,
    userId,
    editing,
    form,
    saving,
    selectedFile,
    previewUrl,
    fileInputRef,
    handleLike,
    startEdit,
    cancelEdit,
    handleEditChange,
    handleFileSelect,
    handleProfilePicClick,
    handleSaveProfile,
    refreshPosts,
  } = useProfile();

  const navItems = buildNavItems(user?._id);
  const bottomNavItems = buildBottomNavItems(user?._id);

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex">
        <Sidebar user={user} navItems={navItems} />
        <main className="flex-1 lg:ml-72 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading profile...</p>
          </div>
        </main>
        <BottomNav bottomNavItems={bottomNavItems} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex">
        <Sidebar user={user} navItems={navItems} />
        <main className="flex-1 lg:ml-72 flex items-center justify-center">
          <div className="text-center">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
            <p className="text-gray-600">{error}</p>
            <p className="text-gray-500 mt-2">User ID: {userId || "Not provided"}</p>
            <button
              onClick={() => navigate('/')}
              className="mt-4 px-6 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            >
              Go Home
            </button>
          </div>
        </main>
        <BottomNav bottomNavItems={bottomNavItems} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <Sidebar user={user} navItems={navItems} />

      <main className="flex-1 lg:ml-72">
        <div className="max-w-4xl mx-auto px-4 py-6 pb-20">
          {profile ? (
            <>
              {/* Profile Header / Edit Form */}
              {editing ? (
                <ProfileEditForm
                  form={form}
                  saving={saving}
                  selectedFile={selectedFile}
                  previewUrl={previewUrl}
                  fileInputRef={fileInputRef}
                  handleEditChange={handleEditChange}
                  handleFileSelect={handleFileSelect}
                  handleProfilePicClick={handleProfilePicClick}
                  handleSaveProfile={handleSaveProfile}
                  cancelEdit={cancelEdit}
                />
              ) : (
                <ProfileHeader
                  profile={profile}
                  postsCount={posts.length}
                  handleEditProfile={startEdit}
                />
              )}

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
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
              <div className="text-gray-400 text-6xl mb-4">😕</div>
              <h3 className="text-xl text-gray-600 mb-2">No profile data</h3>
              <p className="text-gray-500">Unable to load profile information</p>
            </div>
          )}
        </div>
      </main>

      <BottomNav bottomNavItems={bottomNavItems} />
    </div>
  );
}

export default Profile;
