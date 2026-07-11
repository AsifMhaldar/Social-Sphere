import { useState, useRef } from "react";
import { getSocket } from "../../../utils/socket";
import {
  getMessages,
  sendMessage,
  createConversation,
} from "../../../utils/chatApi";

/**
 * Handles: open chat, send message, typing indicator, call actions.
 */
export function useChat({
  userId,
  isMobile,
  setSidebarOpen,
  setMessages,
  setUnreadCounts,
  setSelectedCallType,
  setShowCallModal,
  setIncomingCall,
  callTypeIncoming,
  incomingCall,
  onlineUsers,
}) {
  const [currentChat, setCurrentChat] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const typingTimeout = useRef(null);

  // ── Helpers ──────────────────────────────────────────────
  const isUserOnline = (id) => onlineUsers.includes(id);

  const formatMessageTime = (timestamp) =>
    new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  const currentChatFriend = currentChat?.members.find((m) => m !== userId);

  // ── Open a chat ───────────────────────────────────────────
  const openChatWithUser = async (selectedUser, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    if (!selectedUser?._id) return;

    setLoading(true);
    setSelectedUserId(selectedUser._id);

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
    } finally {
      setLoading(false);
    }
  };

  // ── Send message ──────────────────────────────────────────
  const handleSend = async (text) => {
    if (!currentChat || !text.trim()) return;

    const receiverId = currentChat.members.find(
      (m) => m._id !== userId
    )?._id;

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
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === tempMessage._id ? { ...msg, status: "failed" } : msg
        )
      );
    }
  };

  // ── Typing indicator ──────────────────────────────────────
  const handleTyping = () => {
    const receiverId = currentChat?.members.find(
      (m) => (typeof m === "string" ? m : m._id) !== userId
    );
    if (!receiverId) return;

    getSocket()?.emit("typing", {
      receiverId:
        typeof receiverId === "string" ? receiverId : receiverId?._id,
    });

    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {}, 2000);
  };

  // ── Call helpers ──────────────────────────────────────────
  const startCall = (type) => {
    if (!currentChatFriend) return;
    const friend = currentChat.members.find(
      (m) => (typeof m === "string" ? m : m._id) !== userId
    );
    if (!friend) return;
    setSelectedCallType(type);
    setShowCallModal(true);
  };

  const acceptCall = () => {
    setSelectedCallType(callTypeIncoming);
    setShowCallModal(true);
    setTimeout(() => setIncomingCall(null), 0);
  };

  const rejectCall = () => {
    getSocket()?.emit("endCall", { toUserId: incomingCall.fromUserId });
    setIncomingCall(null);
  };

  return {
    currentChat,
    selectedUserId,
    loading,
    currentChatFriend,
    isUserOnline,
    formatMessageTime,
    openChatWithUser,
    handleSend,
    handleTyping,
    startCall,
    acceptCall,
    rejectCall,
  };
}
