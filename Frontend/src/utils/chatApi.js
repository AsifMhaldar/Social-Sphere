import axiosClient from "./axiosClient";

export const getUserConversations = (userId) =>
  axiosClient.get(`/chat/conversation/${userId}`);

export const getMessages = (conversationId) =>
  axiosClient.get(`/chat/message/${conversationId}`);

export const sendMessage = (data) =>
  axiosClient.post(`/chat/message`, data);

export const createConversation = (data) =>
  axiosClient.post(`/chat/conversation`, data);

export const getAllUsers = () =>
  axiosClient.get(`/user/all`);

export const uploadChatFile = (formData) =>
  axiosClient.post(`/chat/upload`, formData);

export const toggleReaction = (data) =>
  axiosClient.post(`/chat/message/reaction`, data);

export const deleteMessage = (messageId) =>
  axiosClient.delete(`/chat/message/${messageId}`);

export const blockUser = (userId) =>
  axiosClient.post(`/user/block`, { userId });

export const unblockUser = (userId) =>
  axiosClient.post(`/user/unblock`, { userId });
