const express = require('express');

const profileRouter = express.Router();
const userMiddleware = require('../middleware/user.middleware');
const {
    getProfile,
    getAllProfiles,
    updateProfile,
    followUser,
    unfollowUser,
    getUserPosts,
    getFollowers,
    getFollowing,
    getSuggestedUsers,
    getUserProfile,
    getLikes,
    acceptFollowRequest,
    declineFollowRequest,
    cancelFollowRequest,
    getNotifications,
    searchUsers
} = require('../controllers/profile.controller');
const upload = require('../config/multerConfig')


profileRouter.get('/getProfile/:id',userMiddleware, getProfile);
profileRouter.get('/getUserProfile/:id', userMiddleware, getUserProfile);  // this is fined the particular user like if i go on my page then suggested people are also there so i want the profile that people, that why i am writing this route 
profileRouter.get('/getAllProfiles', getAllProfiles);
profileRouter.put('/updateProfile/:id', userMiddleware, upload.single('profilePic'), updateProfile);
profileRouter.post('/follow/:id',userMiddleware, followUser);
profileRouter.post('/unfollow/:id', userMiddleware, unfollowUser);
profileRouter.get('/getUserPosts/:id',userMiddleware, getUserPosts);
profileRouter.get('/followers/:id', userMiddleware, getFollowers);
profileRouter.get('/following/:id', userMiddleware, getFollowing);
profileRouter.get('/suggested', userMiddleware, getSuggestedUsers);
profileRouter.get('/search', userMiddleware, searchUsers);

// Follow requests + notifications
profileRouter.get('/notifications', userMiddleware, getNotifications);
profileRouter.post('/follow-request/:id/accept', userMiddleware, acceptFollowRequest);
profileRouter.post('/follow-request/:id/decline', userMiddleware, declineFollowRequest);
profileRouter.post('/follow-request/:id/cancel', userMiddleware, cancelFollowRequest);


module.exports = profileRouter;

