import { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import axiosClient from "../../../utils/axiosClient";

/**
 * Fetches profile + posts and exposes all handlers
 * for the Edit page (update profile, delete post, file upload).
 */
export function useEditProfile() {
  const { userId } = useParams();

  const [profile, setProfile]           = useState(null);
  const [userPosts, setUserPosts]       = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [editLoading, setEditLoading]   = useState(false);
  const [deleteLoading, setDeleteLoading] = useState({});
  const [uploading, setUploading] = useState(false); // eslint-disable-line no-unused-vars
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl]     = useState("");

  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    bio: "",
    profilePic: "",
  });

  const fileInputRef = useRef(null);

  // ── Fetch data ───────────────────────────────────────────────
  const fetchProfileAndPosts = async () => {
    setLoading(true);
    try {
      const [profileResponse, postsResponse] = await Promise.all([
        axiosClient.get(`/profile/getProfile/${userId}`),
        axiosClient.get(`/posts/user/${userId}/posts`),
      ]);

      setProfile(profileResponse.data);

      if (profileResponse.data.user) {
        setEditForm({
          firstName: profileResponse.data.user.firstName || "",
          lastName:  profileResponse.data.user.lastName  || "",
          bio:       profileResponse.data.user.bio        || "",
          profilePic:profileResponse.data.user.profilePic || "",
        });
        setPreviewUrl(profileResponse.data.user.profilePic || "");
      }

      if (Array.isArray(postsResponse.data)) {
        setUserPosts(postsResponse.data);
      } else if (postsResponse.data && Array.isArray(postsResponse.data.posts)) {
        setUserPosts(postsResponse.data.posts);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
      setError(err.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) {
      setError("User ID not found in URL");
      setLoading(false);
      return;
    }
    fetchProfileAndPosts();
  }, [userId]);

  // ── File selection ────────────────────────────────────────────
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg","image/jpg","image/png","image/gif","image/webp"];
    if (!allowedTypes.includes(file.type)) {
      alert("Please select a valid image file (JPEG, PNG, GIF, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("File size should be less than 5MB");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreviewUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleProfilePicClick = () => fileInputRef.current.click();

  // ── Form change ───────────────────────────────────────────────
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  // ── Update profile ────────────────────────────────────────────
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!userId || editLoading) return;
    setEditLoading(true);

    try {
      const formData = new FormData();
      formData.append("firstName",  editForm.firstName);
      formData.append("lastName",   editForm.lastName);
      formData.append("bio",        editForm.bio);
      if (selectedFile) {
        formData.append("profilePic", selectedFile);
      } else if (editForm.profilePic) {
        formData.append("profilePic", editForm.profilePic);
      }

      const response = await axiosClient.put(
        `/profile/updateProfile/${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setProfile((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          firstName:  response.data.firstName,
          lastName:   response.data.lastName,
          bio:        response.data.bio,
          profilePic: response.data.profilePic,
        },
      }));

      setPreviewUrl(response.data.profilePic);
      setSelectedFile(null);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Update error:", err);
      alert(err.response?.data?.message || "Failed to update profile");
    } finally {
      setEditLoading(false);
    }
  };

  // ── Delete post ───────────────────────────────────────────────
  const handleDeletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post? This action cannot be undone.")) return;

    setDeleteLoading((prev) => ({ ...prev, [postId]: true }));
    try {
      await axiosClient.delete(`/posts/${postId}`);
      setUserPosts((prev) => prev.filter((p) => p._id !== postId));
      setProfile((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          postCount: Math.max(0, (prev.user.postCount || 0) - 1),
        },
      }));
      alert("Post deleted successfully!");
    } catch (err) {
      console.error("Error deleting post:", err);
      alert(err.response?.data?.message || "Failed to delete post");
    } finally {
      setDeleteLoading((prev) => ({ ...prev, [postId]: false }));
    }
  };

  return {
    userId,
    profile,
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
    refreshData: fetchProfileAndPosts,
  };
}
