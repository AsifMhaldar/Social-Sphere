import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosClient from '../../../utils/axiosClient';

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [likingPosts, setLikingPosts] = useState({});
  const { userId } = useParams();
  const navigate = useNavigate();
  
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

  // Navigate to edit page
  const handleEditProfile = () => {
    navigate(`/edit/${userId}`);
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
    handleLike,
    handleEditProfile,
    refreshPosts,
  };
}
