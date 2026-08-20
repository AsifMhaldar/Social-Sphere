import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import axiosClient from '../../../utils/axiosClient';
import { connectSocket } from '../../../utils/socket';

export function useUserProfile() {
  const navigate = useNavigate();
  const { user: currentUser } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [followLoading, setFollowLoading] = useState(false);
  const [likingPosts, setLikingPosts] = useState({});
  const [activeTab, setActiveTab] = useState('posts');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { userId } = useParams();

  useEffect(() => {
    if (!userId || userId === 'undefined') {
      setError("User ID not found in URL");
      setLoading(false);
      return;
    }
    
    Promise.all([
      fetchProfile(userId),
      fetchUserPosts(userId)
    ]).finally(() => {
      setLoading(false);
    });
  }, [userId]);

  // Listen for follow-request resolution (accepted/declined) so the
  // button flips live without needing a refresh.
  useEffect(() => {
    if (!userId || !currentUser?._id) return;
    const socket = connectSocket();
    if (!socket) return;

    const onResolved = ({ targetUserId, accepted }) => {
      if (targetUserId?.toString() !== userId?.toString()) return;
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              user: {
                ...prev.user,
                isFollowing: Boolean(accepted),
                followRequestPending: false,
              },
            }
          : prev
      );
    };

    socket.on('followRequestResolved', onResolved);
    return () => socket.off('followRequestResolved', onResolved);
  }, [userId, currentUser?._id]);

  const fetchProfile = async (id) => {
    try {
      const response = await axiosClient.get(`/profile/getUserProfile/${id}`);
      setProfile(response.data);
    } catch (error) {
      setError(error.response?.data?.message || "Failed to load profile");
    }
  };

  const fetchUserPosts = async (id) => {
    setPostsLoading(true);
    try {
      const response = await axiosClient.get(`/posts/user/${id}/posts`);
      
      let postsData = [];
      if (Array.isArray(response.data)) {
        postsData = response.data;
      } else if (response.data && Array.isArray(response.data.posts)) {
        postsData = response.data.posts;
      }
      
      setPosts(postsData);
    } catch (error) {
      console.error("Error fetching user posts:", error);
      try {
        const fallbackResponse = await axiosClient.get(`/profile/getUserPosts/${id}`);
        const fallbackData = fallbackResponse.data.posts || fallbackResponse.data;
        if (Array.isArray(fallbackData)) {
          setPosts(fallbackData);
        }
      } catch (fallbackError) {
        console.error("Fallback also failed:", fallbackError);
      }
    } finally {
      setPostsLoading(false);
    }
  };

  const handleLike = async (postId) => {
    if (likingPosts[postId]) return;
    
    setLikingPosts(prev => ({ ...prev, [postId]: true }));
    
    try {
      setPosts(prevPosts => 
        prevPosts.map(post => {
          if (post._id === postId) {
            const wasLiked = post.isLiked || false;
            return {
              ...post,
              isLiked: !wasLiked,
              likesCount: wasLiked ? (post.likesCount || 0) - 1 : (post.likesCount || 0) + 1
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
              likesCount: post.isLiked ? (post.likesCount || 0) + 1 : (post.likesCount || 0) - 1
            };
          }
          return post;
        })
      );
    } finally {
      setLikingPosts(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleFollow = async () => {
    if (!userId || followLoading) return;
    
    setFollowLoading(true);
    try {
      await axiosClient.post(`/profile/follow/${userId}`);
      
      setProfile(prev => ({
        ...prev,
        user: {
          ...prev.user,
          isFollowing: false,
          followRequestPending: true,
        }
      }));
      
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send follow request");
    } finally {
      setFollowLoading(false);
    }
  };

  const handleCancelRequest = async () => {
    if (!userId || followLoading) return;

    setFollowLoading(true);
    try {
      await axiosClient.post(`/profile/follow-request/${userId}/cancel`);

      setProfile(prev => ({
        ...prev,
        user: {
          ...prev.user,
          followRequestPending: false,
        }
      }));
    } catch (error) {
      alert(error.response?.data?.message || "Failed to cancel follow request");
    } finally {
      setFollowLoading(false);
    }
  };

  const handleUnfollow = async () => {
    if (!userId || followLoading) return;
    
    setFollowLoading(true);
    try {
      await axiosClient.post(`/profile/unfollow/${userId}`);
      
      setProfile(prev => ({
        ...prev,
        user: {
          ...prev.user,
          isFollowing: false,
          followersCount: Math.max(0, (prev.user.followersCount || 0) - 1)
        }
      }));
      
    } catch (error) {
      alert(error.response?.data?.message || "Failed to unfollow user");
      fetchProfile(userId);
    } finally {
      setFollowLoading(false);
    }
  };

  const goToMessages = () => {
    navigate('/messages');
  };

  const goBack = () => {
    navigate(-1);
  };

  return {
    currentUser,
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
  };
}
