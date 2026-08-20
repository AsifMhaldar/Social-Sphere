import { useState, useEffect, useRef } from "react";
import { connectSocket, getSocket } from "../../../utils/socket";
import {
  getUserConversations,
  getAllUsers,
} from "../../../utils/chatApi";

/**
 * Loads all users & conversations, then wires up socket events
 * for: online users, incoming messages, typing, seen.
 * (Calls are handled globally by CallProvider.)
 */
export function useMessagesData(userId, activeConversationId) {
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [unreadCounts, setUnreadCounts] = useState({});

  // Refs keep socket listeners reading fresh values without re-registering.
  const userIdRef = useRef(userId);
  const activeConvRef = useRef(activeConversationId);
  const usersRef = useRef(users);
  const conversationsRef = useRef(conversations);

  useEffect(() => {
    userIdRef.current = userId;
    activeConvRef.current = activeConversationId;
    usersRef.current = users;
    conversationsRef.current = conversations;
  });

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

    // Freshly ask for the online list (the socket may already be connected
    // from a previous visit, so the initial broadcast may have been missed).
    socket.emit("requestOnlineUsers");

    socket.on("connect", () => {
      socket.emit("requestOnlineUsers");
    });

    socket.on("getOnlineUsers", setOnlineUsers);

    socket.on("receiveMessage", (data) => {
      if (!data) return;

      const me = userIdRef.current;
      const activeConv = activeConvRef.current;
      const isOwn = data.sender === me || data.sender?._id === me;
      const isActiveConversation = data.conversationId === activeConv;

      // Only render live messages that belong to the currently-open chat.
      // (History for other chats is re-fetched when they're opened.)
      if (isActiveConversation && !isOwn) {
        setMessages((prev) => {
          const exists = prev.find((msg) => msg._id === data._id);
          if (exists) return prev;
          return [...prev, data];
        });

        // We're viewing the conversation, so tell the sender it was read.
        getSocket()?.emit("messageSeen", {
          conversationId: data.conversationId,
          senderId: data.sender?._id || data.sender,
        });
      }

      setConversations((prev) =>
        prev.map((conv) =>
          conv._id === data.conversationId
            ? {
                ...conv,
                lastMessage:
                  data.messageType === "image"
                    ? "📷 Photo"
                    : data.messageType === "voice"
                      ? "🎤 Voice message"
                      : data.messageType === "post"
                        ? "📌 Post"
                        : data.text,
                updatedAt: new Date(),
              }
            : conv
        )
      );

      // Don't count your own echoes, and don't count active-chat messages.
      if (!isOwn && !isActiveConversation) {
        setUnreadCounts((prev) => ({
          ...prev,
          [data.conversationId]: (prev[data.conversationId] || 0) + 1,
        }));
      }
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

    socket.on("messageReaction", ({ messageId, userId, emoji, add }) => {
      setMessages((prev) =>
        prev.map((m) => {
          if (m._id !== messageId) return m;
          const reactions = [...(m.reactions || [])];
          const myIdx = reactions.findIndex(
            (r) => (r.user?._id || r.user) === userId
          );
          const sameEmojiIdx = reactions.findIndex(
            (r) => (r.user?._id || r.user) === userId && r.emoji === emoji
          );

          if (add) {
            if (myIdx >= 0) reactions.splice(myIdx, 1);
            reactions.push({ user: { _id: userId }, emoji });
          } else if (sameEmojiIdx >= 0) {
            reactions.splice(sameEmojiIdx, 1);
          }
          return { ...m, reactions };
        })
      );
    });

    socket.on("messageDeleted", ({ messageId }) => {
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
    });

    return () => {
      socket.off("connect");
      socket.off("getOnlineUsers");
      socket.off("receiveMessage");
      socket.off("typing");
      socket.off("messageSeen");
      socket.off("messageReaction");
      socket.off("messageDeleted");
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
  };
}
