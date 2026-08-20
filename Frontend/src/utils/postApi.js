import axiosClient from "./axiosClient";

export const getReels = (skip, limit) =>
  axiosClient.get("/posts/reels", { params: { skip, limit } });

export const getExplorePosts = (skip, limit, type) =>
  axiosClient.get("/posts/explore", {
    params: { skip, limit, type: type || undefined },
  });

export const getSavedPosts = () => axiosClient.get("/posts/saved");

export const toggleSavePost = (postId) =>
  axiosClient.put(`/posts/${postId}/save`);

export const likePost = (postId) => axiosClient.put(`/posts/${postId}/like`);

export const followUser = (id) => axiosClient.post(`/profile/follow/${id}`);

export const unfollowUser = (id) => axiosClient.post(`/profile/unfollow/${id}`);

export const getNotifications = () => axiosClient.get("/profile/notifications");

export const acceptFollowRequest = (actorId) =>
  axiosClient.post(`/profile/follow-request/${actorId}/accept`);

export const declineFollowRequest = (actorId) =>
  axiosClient.post(`/profile/follow-request/${actorId}/decline`);

export const cancelFollowRequest = (recipientId) =>
  axiosClient.post(`/profile/follow-request/${recipientId}/cancel`);

export const getFollowers = (userId) =>
  axiosClient.get(`/profile/followers/${userId}`);

export const getFollowing = (userId) =>
  axiosClient.get(`/profile/following/${userId}`);

export const getSuggested = () => axiosClient.get("/profile/suggested");

export const searchUsers = (q) =>
  axiosClient.get("/profile/search", { params: { q } });
