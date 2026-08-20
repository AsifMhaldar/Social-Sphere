const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Message = require("../models/message.model");

let io;
// userId -> socketId
const onlineUsers = new Map();

// Emit an event to a specific user (if online)
const emitToUser = (userId, event, payload) => {
  const socketId = onlineUsers.get(userId?.toString());
  if (socketId) {
    io.to(socketId).emit(event, payload);
  }
};

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: [
        process.env.LOCAL_HOST,
        process.env.NETLIFY_FRONTEND
      ].filter(Boolean),
      credentials: true,
    },
  });

  // =============================
  // 🔐 SOCKET AUTH MIDDLEWARE
  // =============================
  io.use((socket, next) => {
    try {
      const cookieHeader = socket.handshake.headers.cookie;

      if (!cookieHeader) {
        console.log("❌ No cookie header");
        return next(new Error("Unauthorized"));
      }

      // Parse cookies safely
      const cookies = Object.fromEntries(
        cookieHeader.split(";").map((c) => {
          const [key, value] = c.trim().split("=");
          return [key, value];
        })
      );

      const token = cookies.token;

      if (!token) {
        console.log("❌ No token found in cookies");
        return next(new Error("Unauthorized"));
      }

      const decoded = jwt.verify(token, process.env.JWT_KEY);

      socket.user = decoded; // attach user info
      next();
    } catch (err) {
      console.log("❌ Socket auth error:", err.message);
      next(new Error("Unauthorized"));
    }
  });

  // =============================
  // CONNECTION
  // =============================
  io.on("connection", (socket) => {
    const userId = socket.user._id;

    console.log("🔥 Socket connected:", userId);

    onlineUsers.set(userId.toString(), socket.id);

    console.log("👥 Online Users:", Array.from(onlineUsers.keys()));

    io.emit("getOnlineUsers", Array.from(onlineUsers.keys()));

    // Allow a client to re-request the online list (e.g. on page mount/reconnect)
    socket.on("requestOnlineUsers", () => {
      socket.emit("getOnlineUsers", Array.from(onlineUsers.keys()));
    });

    // =============================
    // 💬 SEND MESSAGE
    // =============================
    socket.on("sendMessage", ({ conversationId, receiverId, text, messageId, messageType, imageUrl, audioUrl, duration, postId, post }) => {
      const receiverSocketId = onlineUsers.get(receiverId?.toString());

      const messageData = {
        _id: messageId,
        conversationId,
        sender: socket.user._id,
        text,
        messageType: messageType || "text",
        imageUrl: imageUrl || "",
        audioUrl: audioUrl || "",
        duration: duration || 0,
        post: post || postId || null,
        createdAt: new Date(),
        status: "delivered",
      };

      console.log("📨 Sending message:", messageData);

      // send to receiver
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receiveMessage", messageData);
      }

      // send back to sender
      socket.emit("receiveMessage", messageData);
    });

    socket.on("typing", ({ receiverId }) => {
      const receiverSocketId = onlineUsers.get(receiverId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("typing", socket.user._id);
      }
    });

    socket.on("messageSeen", async ({ conversationId, senderId }) => {
      try {
        await Message.updateMany(
          { conversationId, sender: senderId, seen: false },
          { $set: { seen: true } }
        );
      } catch (err) {
        console.error("❌ Failed to mark messages seen:", err);
      }

      const senderSocketId = onlineUsers.get(senderId?.toString());

      if (senderSocketId) {
        io.to(senderSocketId).emit("messageSeen", { conversationId });
      }
    });


    // =============================
    // 😀 MESSAGE REACTION
    // =============================
    socket.on("messageReaction", ({ conversationId, receiverId, messageId, userId, emoji, add }) => {
      const receiverSocketId = onlineUsers.get(receiverId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("messageReaction", {
          conversationId,
          messageId,
          userId,
          emoji,
          add,
        });
      }
    });

    // =============================
    // 🗑️ DELETE MESSAGE
    // =============================
    socket.on("deleteMessage", ({ conversationId, receiverId, messageId }) => {
      const receiverSocketId = onlineUsers.get(receiverId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("messageDeleted", {
          conversationId,
          messageId,
        });
      }
    });

    // =============================
    // 📞 CALL USER
    // =============================
    socket.on("callUser", ({ toUserId, offer, callType }) => {
      console.log("📞 Call request:", toUserId);

      const receiverSocketId = onlineUsers.get(toUserId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("incomingCall", {
          fromUserId: socket.user._id,
          offer,
          callType,
        });
      } else {
        socket.emit("callFailed", { reason: "User is offline" });
      }
    });

    // =============================
    // 📞 ANSWER CALL
    // =============================
    socket.on("answerCall", ({ toUserId, answer }) => {
      console.log("📤 Sending callAnswered to:", toUserId);
      const receiverSocketId = onlineUsers.get(toUserId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("callAnswered", {
          answer,
        });
      }
    });

    // =============================
    // ❄️ ICE CANDIDATES
    // =============================
    socket.on("iceCandidate", ({ toUserId, candidate }) => {
      const receiverSocketId = onlineUsers.get(toUserId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("iceCandidate", {
          candidate,
        });
      }
    });

    // =============================
    // ❌ REJECT CALL
    // =============================
    socket.on("callRejected", ({ toUserId }) => {
      const receiverSocketId = onlineUsers.get(toUserId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("callRejected");
      }
    });

    // =============================
    // 🔚 END CALL
    // =============================
    socket.on("endCall", ({ toUserId }) => {
      const receiverSocketId = onlineUsers.get(toUserId?.toString());

      if (receiverSocketId) {
        io.to(receiverSocketId).emit("callEnded");
      }
    });

    // =============================
    // ❌ DISCONNECT
    // =============================
    socket.on("disconnect", (reason) => {
      console.log("❌ Socket disconnected:", userId);
      console.log("Reason:", reason);

      onlineUsers.delete(userId.toString());
      io.emit("getOnlineUsers", Array.from(onlineUsers.keys()));
    });
  });
};

module.exports = { initializeSocket, emitToUser };
