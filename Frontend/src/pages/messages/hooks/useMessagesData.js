import { useState, useEffect } from "react";
import { connectSocket, getSocket } from "../../../utils/socket";
import {
  getUserConversations,
  getAllUsers,
} from "../../../utils/chatApi";

/**
 * Loads all users & conversations, then wires up socket events
 * for: online users, incoming messages, typing, seen, calls.
 */
export function useMessagesData(userId) {
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [unreadCounts, setUnreadCounts] = useState({});
  const [incomingCall, setIncomingCall] = useState(null);
  const [callTypeIncoming, setCallTypeIncoming] = useState(null);
  const [showCallModal, setShowCallModal] = useState(false);

  // ── Load initial data ──────────────────────────────────────
  useEffect(() => {
    if (!userId) return;
    const loadData = async () => {
      try {
        const [usersRes, convRes] = await Promise.all([
          getAllUsers(),
          getUserConversations(userId),
        ]);
        setUsers(usersRes.data.filter((u) => u._id !== userId));
        setConversations(convRes.data);
      } catch (error) {
        console.error("Error loading data:", error);
      }
    };
    loadData();
    connectSocket();
  }, [userId]);

  // ── Socket events ──────────────────────────────────────────
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on("getOnlineUsers", setOnlineUsers);

    socket.on("receiveMessage", (data) => {
      if (!data) return;

      setMessages((prev) => {
        const exists = prev.find((msg) => msg._id === data._id);
        if (exists) return prev;
        // Only add if the message belongs to the active conversation
        // (currentChat is managed outside; components filter themselves)
        return [...prev, data];
      });

      setConversations((prev) =>
        prev.map((conv) =>
          conv._id === data.conversationId
            ? { ...conv, lastMessage: data.text, updatedAt: new Date() }
            : conv
        )
      );

      setUnreadCounts((prev) => ({
        ...prev,
        [data.conversationId]: (prev[data.conversationId] || 0) + 1,
      }));
    });

    socket.on("typing", (senderId) => {
      setTypingUser(senderId);
      setTimeout(() => setTypingUser(null), 3000);
    });

    socket.on("messageSeen", ({ conversationId }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.conversationId === conversationId
            ? { ...msg, status: "seen" }
            : msg
        )
      );
    });

    socket.on("incomingCall", ({ fromUserId, offer, callType }) => {
      setIncomingCall({ fromUserId, offer });
      setCallTypeIncoming(callType);
    });

    socket.on("callEnded", () => {
      setIncomingCall(null);
      setShowCallModal(false);
    });

    return () => {
      socket.off("getOnlineUsers");
      socket.off("receiveMessage");
      socket.off("typing");
      socket.off("messageSeen");
      socket.off("incomingCall");
      socket.off("callEnded");
    };
  }, []);

  return {
    users,
    setUsers,
    conversations,
    setConversations,
    messages,
    setMessages,
    onlineUsers,
    typingUser,
    unreadCounts,
    setUnreadCounts,
    incomingCall,
    setIncomingCall,
    callTypeIncoming,
    setCallTypeIncoming,
    showCallModal,
    setShowCallModal,
  };
}
