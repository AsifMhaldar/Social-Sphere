const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isAudio = file.mimetype.startsWith("audio");
    const isImage = file.mimetype.startsWith("image");
    return {
      folder: "kamsa/chat",
      resource_type: isAudio ? "video" : isImage ? "image" : "auto",
      allowed_formats: isAudio
        ? ["mp3", "wav", "webm", "ogg", "m4a", "aac", "mp4"]
        : isImage
          ? ["jpg", "jpeg", "png", "webp", "gif"]
          : ["jpg", "jpeg", "png", "webp", "gif", "mp3", "wav", "webm", "ogg", "m4a", "aac", "mp4"],
    };
  },
});

const uploadChat = multer({ storage });

module.exports = uploadChat;
