import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useEditProfile } from "./hooks/useEditProfile";
import LoadingScreen  from "./components/LoadingScreen";
import ErrorScreen    from "./components/ErrorScreen";
import EditHeader     from "./components/EditHeader";
import EditTabs       from "./components/EditTabs";
import ProfileForm    from "./components/ProfileForm";
import PostsManager   from "./components/PostsManager";

export default function Edit() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");

  const {
    userId,
    userPosts,
    loading,
    error,
    editForm,
    editLoading,
    deleteLoading,
    uploading,
    selectedFile,
    previewUrl,
    fileInputRef,
    handleFileSelect,
    handleProfilePicClick,
    handleEditChange,
    handleUpdateProfile,
    handleDeletePost,
    refreshData,
  } = useEditProfile();

  const goToProfile = () => navigate(`/profile/${userId}`);

  if (loading) return <LoadingScreen />;
  if (error)   return <ErrorScreen error={error} />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">

        <EditHeader goToProfile={goToProfile} refreshData={refreshData} />

        <EditTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          postsCount={userPosts.length}
        />

        {activeTab === "profile" && (
          <ProfileForm
            editForm={editForm}
            previewUrl={previewUrl}
            selectedFile={selectedFile}
            uploading={uploading}
            editLoading={editLoading}
            fileInputRef={fileInputRef}
            handleProfilePicClick={handleProfilePicClick}
            handleFileSelect={handleFileSelect}
            handleEditChange={handleEditChange}
            handleUpdateProfile={handleUpdateProfile}
            goToProfile={goToProfile}
          />
        )}

        {activeTab === "posts" && (
          <PostsManager
            userPosts={userPosts}
            deleteLoading={deleteLoading}
            handleDeletePost={handleDeletePost}
          />
        )}

      </div>
    </div>
  );
}
