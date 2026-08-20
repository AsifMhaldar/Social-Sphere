import { useState, useRef } from "react";
import { getSocket } from "../../../utils/socket";
import {
  getMessages,
  sendMessage,
  createConversation,
  uploadChatFile,
  toggleReaction,
  deleteMessage,
} from "../../../utils/chatApi";

/**
 * Handles: open chat, send text, send image, send voice, reactions, delete.
 * (Call actions now come from the global CallProvider.)
 */
export function useChat({
  userId,
  isMobile,
  setSidebarOpen,
  setMessages,
  setUnreadCounts,
  onlineUsers,
  currentChat,
  setCurrentChat,
  messages,
}) {
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [friendUser, setFriendUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [blockedByOther, setBlockedByOther] = useState(false);
  const typingTimeout = useRef(null);

  // Conversation members can be unpopulated id strings OR populated user objects.
  const toId = (m) => (typeof m === "string" ? m : m?._id);

  // ── Helpers ──────────────────────────────────────────────
  const isUserOnline = (id) => onlineUsers.includes(id);

  const formatMessageTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  // The populated user object for the friend (used for header, calls, etc.)
  const currentChatFriend = friendUser;

  // The friend's id string, robust to populated/unpopulated members
  const currentChatReceiverId = currentChat?.members
    .map(toId)
    .find((id) => id !== userId);

  // ── Open a chat ───────────────────────────────────────────
  const openChatWithUser = async (selectedUser, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!selectedUser?._id) return;

    setLoading(true);
    setSelectedUserId(selectedUser._id);
    setFriendUser(selectedUser);
    setBlockedByOther(false);

    try {
      const convRes = await createConversation({
        senderId: userId,
        receiverId: selectedUser._id,
      });
      setCurrentChat(convRes.data);

      const messageRes = await getMessages(convRes.data._id);
      setMessages(messageRes.data);

      getSocket()?.emit("messageSeen", {
        conversationId: convRes.data._id,
        senderId: selectedUser._id,
      });

      setUnreadCounts((prev) => ({ ...prev, [convRes.data._id]: 0 }));
      if (isMobile) setSidebarOpen(false);
    } catch (error) {
      console.error("Error opening chat:", error);
      if (error?.response?.status === 403) setBlockedByOther(true);
    } finally {
      setLoading(false);
    }
  };

  // ── Send message ──────────────────────────────────────────
  const handleSend = async (text) => {
    if (!currentChat || !text.trim() || !currentChatReceiverId) return;

    const receiverId = currentChatReceiverId;

    const tempMessage = {
      _id: Date.now().toString(),
      conversationId: currentChat._id,
      sender: userId,
      text: text.trim(),
      createdAt: new Date().toISOString(),
      status: "sent",
    };

    setMessages((prev) => [...prev, tempMessage]);

    try {
      const res = await sendMessage({
        conversationId: currentChat._id,
        sender: userId,
        text: text.trim(),
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempMessage._id
            ? { ...res.data, status: "sent" }
            : msg
        )
      );

      getSocket()?.emit("sendMessage", {
        conversationId: currentChat._id,
        senderId: userId,
        receiverId,
        text: text.trim(),
        messageId: res.data._id,
      });

      if (isUserOnline(receiverId)) {
        setTimeout(() => {
          setMessages((prev) =>
            prev.map((msg) =>
              msg._id === res.data._id
                ? { ...msg, status: "delivered" }
                : msg
            )
          );
        }, 1000);
      }
    } catch (error) {
      console.error("Error sending message:", error);
      if (error?.response?.status === 403) setBlockedByOther(true);
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempMessage._id ? { ...msg, status: "failed" } : msg
        )
      );
    }
  };

  // ── Send image ────────────────────────────────────────────
  const handleSendImage = async (file) => {
    if (!currentChat || !currentChatReceiverId || !file) return;

    const receiverId = currentChatReceiverId;
    const tempId = Date.now().toString();

    const tempMessage = {
      _id: tempId,
      conversationId: currentChat._id,
      sender: userId,
      text: "",
      messageType: "image",
      imageUrl: URL.createObjectURL(file),
      createdAt: new Date().toISOString(),
      status: "uploading",
    };

    setMessages((prev) => [...prev, tempMessage]);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await uploadChatFile(formData);
      const imageUrl = uploadRes.data.url;

      const res = await sendMessage({
        conversationId: currentChat._id,
        sender: userId,
        imageUrl,
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempId ? { ...res.data, status: "sent" } : msg
        )
      );

      getSocket()?.emit("sendMessage", {
        conversationId: currentChat._id,
        senderId: userId,
        receiverId,
        text: "",
        messageId: res.data._id,
        messageType: "image",
        imageUrl,
      });
    } catch (error) {
      console.error("Error sending image:", error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempId ? { ...msg, status: "failed" } : msg
        )
      );
    }
  };

  // ── Send voice ────────────────────────────────────────────
  const handleSendVoice = async (audioBlob, duration) => {
    if (!currentChat || !currentChatReceiverId || !audioBlob) return;

    const receiverId = currentChatReceiverId;
    const tempId = Date.now().toString();

    const tempMessage = {
      _id: tempId,
      conversationId: currentChat._id,
      sender: userId,
      text: "",
      messageType: "voice",
      audioUrl: URL.createObjectURL(audioBlob),
      duration: duration || 0,
      createdAt: new Date().toISOString(),
      status: "uploading",
    };

    setMessages((prev) => [...prev, tempMessage]);

    try {
      const formData = new FormData();
      formData.append("file", audioBlob, "voice.webm");
      formData.append("duration", String(duration || 0));
      const uploadRes = await uploadChatFile(formData);
      const audioUrl = uploadRes.data.url;

      const res = await sendMessage({
        conversationId: currentChat._id,
        sender: userId,
        audioUrl,
        duration: duration || 0,
      });

      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempId ? { ...res.data, status: "sent" } : msg
        )
      );

      getSocket()?.emit("sendMessage", {
        conversationId: currentChat._id,
        senderId: userId,
        receiverId,
        text: "",
        messageId: res.data._id,
        messageType: "voice",
        audioUrl,
        duration: duration || 0,
      });
    } catch (error) {
      console.error("Error sending voice:", error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempId ? { ...msg, status: "failed" } : msg
        )
      );
    }
  };

  // ── Reaction ──────────────────────────────────────────────
  const handleReaction = async (messageId, emoji) => {
    if (!currentChat || !currentChatReceiverId || !messageId) return;

    const receiverId = currentChatReceiverId;

    const target = messages.find((m) => m._id === messageId);
    const myReaction = (target?.reactions || []).find(
      (r) => (r.user?._id || r.user) === userId
    );
    const add = !(myReaction && myReaction.emoji === emoji);

    // Optimistic update
    setMessages((prev) =>
      prev.map((m) => {
        if (m._id !== messageId) return m;
        const reactions = [...(m.reactions || [])];
        const myIdx = reactions.findIndex(
          (r) => (r.user?._id || r.user) === userId
        );
        const sameEmojiIdx = reactions.findIndex(
          (r) =>
            (r.user?._id || r.user) === userId && r.emoji === emoji
        );

        if (sameEmojiIdx >= 0) {
          reactions.splice(sameEmojiIdx, 1);
        } else {
          if (myIdx >= 0) reactions.splice(myIdx, 1);
          reactions.push({ user: { _id: userId }, emoji });
        }
        return { ...m, reactions };
      })
    );

    getSocket()?.emit("messageReaction", {
      conversationId: currentChat._id,
      receiverId,
      messageId,
      userId,
      emoji,
      add,
    });

    try {
      await toggleReaction({ messageId, emoji });
    } catch (error) {
      console.error("Reaction error:", error);
    }
  };

  // ── Delete (unsend) ───────────────────────────────────────
  const handleDelete = async (messageId) => {
    if (!currentChat || !currentChatReceiverId || !messageId) return;

    const receiverId = currentChatReceiverId;

    setMessages((prev) =>
      prev.map((m) =>
        m._id === messageId
          ? {
              ...m,
              deleted: true,
              messageType: "deleted",
              text: "",
              imageUrl: "",
              audioUrl: "",
              reactions: [],
            }
          : m
      )
    );

    getSocket()?.emit("deleteMessage", {
      conversationId: currentChat._id,
      receiverId,
      messageId,
    });

    try {
      await deleteMessage(messageId);
    } catch (error) {
      console.error("Delete message error:", error);
    }
  };

  // ── Typing indicator ──────────────────────────────────────
  const handleTyping = () => {
    if (!currentChatReceiverId) return;

    getSocket()?.emit("typing", { receiverId: currentChatReceiverId });

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {}, 2000);
  };

  return {
    currentChat,
    selectedUserId,
    loading,
    currentChatFriend,
    isUserOnline,
    formatMessageTime,
    blockedByOther,
    openChatWithUser,
    handleSend,
    handleSendImage,
    handleSendVoice,
    handleReaction,
    handleDelete,
    handleTyping,
  };
}
