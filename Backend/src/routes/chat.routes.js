const express = require("express");
const router = express.Router();

const {
  createConversation,
  getUserConversations,
  sendMessage,
  getMessages,
  toggleReaction,
  deleteMessage,
} = require("../controllers/chat.controller");
const userMiddleware = require('../middleware/user.middleware');
const uploadChat = require("../middleware/upload.chat");

router.post("/conversation", userMiddleware, createConversation);
router.get("/conversation/:userId", userMiddleware, getUserConversations);
router.post("/message", userMiddleware, sendMessage);
router.get("/message/:conversationId", userMiddleware, getMessages);
router.delete("/message/:messageId", userMiddleware, deleteMessage);
router.post("/message/reaction", userMiddleware, toggleReaction);

router.post(
  "/upload",
  userMiddleware,
  uploadChat.single("file"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    res.status(200).json({
      url: req.file.path,
      duration: req.body.duration || 0,
    });
  }
);

module.exports = router;   // ✅ VERY IMPORTANT
