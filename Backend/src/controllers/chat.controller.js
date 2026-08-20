import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

/*
=========================================
Create or Get Conversation
=========================================
*/
export const createConversation = async (req, res) => {
  try {
    const senderId = req.user.id;   // ✅ from middleware
    const { receiverId } = req.body;

    if (!receiverId) {
      return res.status(400).json({ message: "Receiver required" });
    }

    const [sender, receiver] = await Promise.all([
      User.findById(senderId),
      User.findById(receiverId),
    ]);

    if (!receiver) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if conversation already exists (allows reopening a blocked chat
    // so the user can unblock; messaging is still blocked downstream).
    const existing = await Conversation.findOne({
      members: { $all: [senderId, receiverId] },
    });

    if (existing) {
      return res.status(200).json(existing);
    }

    if (
      (sender?.blocked || []).includes(receiverId) ||
      (receiver?.blocked || []).includes(senderId)
    ) {
      return res.status(403).json({ message: "Cannot chat with this user" });
    }

    const newConversation = await Conversation.create({
      members: [senderId, receiverId],
    });

    res.status(201).json(newConversation);

  } catch (err) {
    console.error("Conversation error:", err);
    res.status(500).json({ message: "Failed to create conversation" });
  }
};


/*
=========================================
Get User Conversations
=========================================
*/
export const getUserConversations = async (req, res) => {
  try {
    const userId = req.params.userId;

    const user = await User.findById(userId);
    const blocked = user?.blocked || [];

    const conversations = await Conversation.find({
      members: { $in: [userId] },
    })
      .populate("members", "firstName lastName email profilePic")
      .sort({ updatedAt: -1 });

    // Drop conversations with blocked users
    const filtered = conversations.filter(
      (conv) =>
        !conv.members.some((m) =>
          blocked.includes(m._id.toString())
        )
    );

    res.status(200).json(filtered);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/*
=========================================
Send Message
=========================================
*/
export const sendMessage = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const sender = req.user.id;
    const { conversationId, text, postId, imageUrl, audioUrl, duration } = req.body;

    if (!conversationId) {
      return res.status(400).json({ message: "Conversation required" });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const otherId = conversation.members.find(
      (m) => m.toString() !== sender
    );

    if (otherId) {
      const [me, other] = await Promise.all([
        User.findById(sender),
        User.findById(otherId),
      ]);

      if (
        (me?.blocked || []).includes(otherId.toString()) ||
        (other?.blocked || []).includes(sender)
      ) {
        return res.status(403).json({ message: "Cannot message this user" });
      }
    }

    let messageType = "text";
    if (postId) messageType = "post";
    else if (imageUrl) messageType = "image";
    else if (audioUrl) messageType = "voice";

    const newMessage = await Message.create({
      conversationId,
      sender,
      text: text || "",
      post: postId || null,
      imageUrl: imageUrl || "",
      audioUrl: audioUrl || "",
      duration: duration || 0,
      messageType,
    });

    // Keep conversation list preview up to date
    const preview =
      messageType === "image"
        ? "📷 Photo"
        : messageType === "voice"
          ? "🎤 Voice message"
          : messageType === "post"
            ? "📌 Post"
            : text || "";

    await Conversation.findByIdAndUpdate(conversationId, { lastMessage: preview });

    const populated = await newMessage.populate([
      { path: "sender", select: "firstName profilePic" },
      { path: "post" }
    ]);

    res.status(201).json(populated);

  } catch (err) {
    console.error("Send message error:", err);
    res.status(500).json({ message: "Failed to send message" });
  }
};



/*
=========================================
Get Messages by Conversation
=========================================
*/
export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      conversationId: req.params.conversationId,
    })
      .populate("sender", "firstName profilePic")
      .populate("reactions.user", "firstName profilePic")
      .populate("post")
      .sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


/*
=========================================
Toggle Reaction on a Message
=========================================
*/
export const toggleReaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { messageId, emoji } = req.body;

    if (!messageId || !emoji) {
      return res.status(400).json({ message: "Message and emoji required" });
    }

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    const conversation = await Conversation.findOne({
      _id: message.conversationId,
      members: { $in: [userId] },
    });
    if (!conversation) {
      return res.status(403).json({ message: "Not part of this conversation" });
    }

    const existingIndex = message.reactions.findIndex(
      (r) => r.user?.toString() === userId && r.emoji === emoji
    );

    if (existingIndex >= 0) {
      // Toggle off
      message.reactions.splice(existingIndex, 1);
    } else {
      // Replace any previous reaction by this user, then add the new one
      message.reactions = message.reactions.filter(
        (r) => r.user?.toString() !== userId
      );
      message.reactions.push({ user: userId, emoji });
    }

    await message.save();
    await message.populate("reactions.user", "firstName profilePic");

    res.status(200).json(message);
  } catch (error) {
    console.error("Reaction error:", error);
    res.status(500).json({ message: error.message });
  }
};


/*
=========================================
Delete a Message (soft, sender only)
=========================================
*/
export const deleteMessage = async (req, res) => {
  try {
    const userId = req.user.id;
    const messageId = req.params.messageId;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    if (message.sender.toString() !== userId) {
      return res.status(403).json({ message: "Can only delete your own messages" });
    }

    message.deleted = true;
    message.messageType = "deleted";
    message.text = "";
    message.imageUrl = "";
    message.audioUrl = "";
    message.post = null;
    message.reactions = [];

    await message.save();

    res.status(200).json(message);
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ message: error.message });
  }
};
