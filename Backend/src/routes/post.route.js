const express = require('express');
const postRouter = express.Router();

const upload = require('../middleware/upload.postandvideo');
const userMiddleware = require('../middleware/user.middleware');

const {
  createPost,
  deletePost,
  getFeed,
  likePost,
  getUserPosts,
  getPost,
  getReels,
  getExplorePosts,
  toggleSavePost,
  getSavedPosts,
} = require('../controllers/post.controller');

const { commentOnPost } = require('../controllers/commentOnPost');

// Create post (photo/video)
postRouter.post('/', userMiddleware, upload.single('media'), createPost);

// Delete post
postRouter.delete('/:id', userMiddleware, deletePost);

// Comment on post
postRouter.post('/:id/comment', userMiddleware, commentOnPost);

// Like/unlike post
postRouter.put('/:id/like', userMiddleware, likePost);

// Get feed
postRouter.get('/feed', userMiddleware, getFeed);

// Get user posts (for profile page) - ✅ NEW ROUTE
postRouter.get('/user/:id/posts', userMiddleware, getUserPosts);

// Get reels (video-only feed) - ✅ NEW ROUTE
postRouter.get('/reels', userMiddleware, getReels);

// Get explore posts (pagination, optional type filter) - ✅ NEW ROUTE
postRouter.get('/explore', userMiddleware, getExplorePosts);

// Get my saved posts - ✅ NEW ROUTE
postRouter.get('/saved', userMiddleware, getSavedPosts);

// Save / unsave a post - ✅ NEW ROUTE
postRouter.put('/:id/save', userMiddleware, toggleSavePost);

// Get single post with details - ✅ NEW ROUTE
postRouter.get('/:id', userMiddleware, getPost);

module.exports = postRouter;