import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../../../utils/axiosClient';
import { setUser } from '../../../authSlice';

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [likingPosts, setLikingPosts] = useState({});
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", bio: "" });
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);
  const { userId } = useParams();
  const dispatch = useDispatch();
  
  // Get user from Redux
  const { user, isAuthenticated } = useSelector((s) => s.auth);

  useEffect(() => {
    if (!userId) {
      setError("User ID not found in URL");
      setLoading(false);
      return;
    }

    Promise.all([
      fetchProfile(userId),
      fetchPosts(userId)
    ]).finally(() => {
      setLoading(false);
    });
  }, [userId]);

  // Fetch user profile info
  const fetchProfile = async (id) => {
    try {
      const response = await axiosClient.get(`/profile/getProfile/${id}`);
      setProfile(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load profile");
    }
  };

  // Fetch user's posts
  const fetchPosts = async (id) => {
    setPostsLoading(true);
    try {
      const response = await axiosClient.get(`/profile/getUserPosts/${id}`);
      
      let postsData = [];
      if (response.data && Array.isArray(response.data.posts)) {
        postsData = response.data.posts;
      } else if (Array.isArray(response.data)) {
        postsData = response.data;
      }
      
      const transformedPosts = postsData.map(post => ({
        ...post,
        isLiked: post.isLiked || false,
        likesCount: post.likesCount || post.likes?.length || 0,
        commentsCount: post.commentsCount || post.comments?.length || 0,
      }));
      
      setPosts(transformedPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      setPosts([]);
    } finally {
      setPostsLoading(false);
    }
  };

  // Like/Unlike post
  const handleLike = async (postId) => {
    if (likingPosts[postId]) return;
    
    setLikingPosts(prev => ({ ...prev, [postId]: true }));
    
    try {
      setPosts(prevPosts => 
        prevPosts.map(post => {
          if (post._id === postId) {
            const wasLiked = post.isLiked;
            return {
              ...post,
              isLiked: !wasLiked,
              likesCount: wasLiked ? post.likesCount - 1 : post.likesCount + 1
            };
          }
          return post;
        })
      );

      await axiosClient.put(`/posts/${postId}/like`);
      
    } catch (error) {
      console.error("Error toggling like:", error);
      setPosts(prevPosts => 
        prevPosts.map(post => {
          if (post._id === postId) {
            return {
              ...post,
              isLiked: !post.isLiked,
              likesCount: post.isLiked ? post.likesCount + 1 : post.likesCount - 1
            };
          }
          return post;
        })
      );
      alert(error.response?.data?.message || "Failed to toggle like");
    } finally {
      setLikingPosts(prev => ({ ...prev, [postId]: false }));
    }
  };

  // ── Inline edit profile ──────────────────────────────────────
  const startEdit = () => {
    if (profile?.user) {
      setForm({
        firstName: profile.user.firstName || "",
        lastName:  profile.user.lastName  || "",
        bio:       profile.user.bio        || "",
      });
    }
    setPreviewUrl(profile?.user?.profilePic || "");
    setSelectedFile(null);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setSelectedFile(null);
    setPreviewUrl(profile?.user?.profilePic || "");
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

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

  const handleProfilePicClick = () => fileInputRef.current?.click();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!userId || saving) return;
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("firstName", form.firstName);
      formData.append("lastName",  form.lastName);
      formData.append("bio",       form.bio);
      if (selectedFile) {
        formData.append("profilePic", selectedFile);
      }

      const response = await axiosClient.put(
        `/profile/updateProfile/${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      const updated = response.data;

      setProfile((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          firstName:  updated.firstName,
          lastName:   updated.lastName,
          bio:        updated.bio,
          profilePic: updated.profilePic || prev.user.profilePic,
        },
      }));

      dispatch(setUser({
        ...user,
        firstName:  updated.firstName,
        lastName:   updated.lastName,
        bio:        updated.bio,
        profilePic: updated.profilePic || user?.profilePic,
      }));

      setPreviewUrl(updated.profilePic || "");
      setSelectedFile(null);
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Update error:", err);
      alert(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  // Refresh posts
  const refreshPosts = () => {
    if (userId) {
      fetchPosts(userId);
    }
  };

  return {
    profile,
    posts,
    loading,
    postsLoading,
    error,
    likingPosts,
    userId,
    user,
    isAuthenticated,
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
  };
}
