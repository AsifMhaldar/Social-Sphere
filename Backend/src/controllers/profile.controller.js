const mongoose = require("mongoose");
const User = require("../models/user.model");
const Post = require('../models/post.model');
const Notification = require("../models/notification.model");
const { emitToUser } = require("../socket/socket");

const hasPendingRequest = async (actorId, recipientId) => {
  const existing = await Notification.findOne({
    actor: actorId,
    recipient: recipientId,
    type: "follow_request",
    status: "pending",
  });
  return Boolean(existing);
};

// const getProfile = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const userProfile = await User.findById(id).select(
//       "_id firstName lastName followers following postCount profilePic views bio"
//     );

//     if (!userProfile) {
//       return res.status(404).json({ message: "User not found" });
//     }

//     res.status(200).json(userProfile);

//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Failed to get user profile" });
//   }
// };


const getAllProfiles = async(req, res)=>{

    try {
        
        const users = await User.find().select("_id firstName lastName followers following postCount profilePic views bio");

        if(!users || users.length == 0){
            return res.status(404).send({message:"Users are not found"});
        }

        res.status(200).json(users);

    } catch (error) {
        res.status(500).send("Users are not found");
    }
    
}

const updateProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, bio } = req.body;

    if (req.user.id !== id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Prepare update data
    const updateData = {};
    
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (bio !== undefined) updateData.bio = bio;
    
    // If file was uploaded, update profilePic
    if (req.file) {
      // Generate URL for the uploaded file
      const fileUrl = `${req.protocol}://${req.get('host')}/uploads/profile-pics/${req.file.filename}`;
      updateData.profilePic = fileUrl;
      console.log('File uploaded:', req.file.filename);
    } else if (req.body.profilePic) {
      // If profilePic is provided in body (as URL), use it
      updateData.profilePic = req.body.profilePic;
    }

    console.log('Updating user with data:', updateData);

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    ).select("_id firstName lastName profilePic bio");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(updatedUser);

  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Failed to update profile", error: error.message });
  }
};

const followUser = async(req, res) =>{

  try {
    
    const userId = req.user.id;
    const {id} = req.params;

    if(!mongoose.Types.ObjectId.isValid(id)){
      return res.status(404).json({message:"Invalid user id"});
    }

    if(userId === id){
      return res.status(404).send("You cannot follow yourself");
    }

    const user = await User.findById(userId);
    const targetUser = await User.findById(id);

    if(!user || !targetUser){
      return res.status(404).send("User not found");
    }

    // Already following -> nothing to do
    if (user.following.includes(id)) {
      return res.status(200).json({ message: "Already following" });
    }

    // Request already pending -> nothing to do
    if (await hasPendingRequest(userId, id)) {
      return res.status(200).json({ message: "Follow request already sent", requestSent: true });
    }

    // Create a follow request notification for the recipient
    const notification = await Notification.create({
      actor: userId,
      recipient: id,
      type: "follow_request",
      status: "pending",
    });

    // Real-time push to the recipient (if online)
    emitToUser(id, "newNotification", {
      notification: {
        _id: notification._id,
        actor: {
          _id: user._id,
          firstName: user.firstName,
          profilePic: user.profilePic,
        },
        type: "follow_request",
        status: "pending",
        createdAt: notification.createdAt,
      },
    });

    res.status(200).json({
      message:"Follow request sent",
      requestSent: true,
    })

  } catch (error) {
    console.log(error);
    res.status(500).send("Failed to send follow request");
  }

}


const unfollowUser = async (req, res) => {
  try {
    const userId = req.user?.id; // Defensive: req.user must exist
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    if (userId === id) {
      return res.status(400).json({ message: "You cannot unfollow yourself" });
    }

    // Cancel any pending follow request I sent to this user
    await Notification.deleteMany({
      actor: userId,
      recipient: id,
      type: "follow_request",
      status: "pending",
    });

    // Atomic updates using $pull
    const [updatedUser, updatedTarget] = await Promise.all([
      User.findByIdAndUpdate(
        userId,
        { $pull: { following: id } },
        { new: true }
      ),
      User.findByIdAndUpdate(
        id,
        { $pull: { followers: userId } },
        { new: true }
      ),
    ]);

    if (!updatedUser || !updatedTarget) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "User unfollowed successfully",
      followingCount: updatedUser.following.length,
      followersCount: updatedTarget.followers.length,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to unfollow user" });
  }
};

const acceptFollowRequest = async (req, res) => {
  try {
    const userId = req.user.id; // recipient (me)
    const { id } = req.params;  // requester (actor)

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const notification = await Notification.findOne({
      actor: id,
      recipient: userId,
      type: "follow_request",
      status: "pending",
    });

    if (!notification) {
      return res.status(404).json({ message: "Follow request not found" });
    }

    const me = await User.findById(userId);
    const requester = await User.findById(id);

    if (!me || !requester) {
      return res.status(404).json({ message: "User not found" });
    }

    if (!me.followers.includes(id)) {
      me.followers.push(id);
      await me.save();
    }
    if (!requester.following.includes(userId)) {
      requester.following.push(userId);
      await requester.save();
    }

    notification.status = "accepted";
    notification.read = true;
    await notification.save();

    // Notify the requester that they were accepted
    await Notification.create({
      actor: userId,
      recipient: id,
      type: "follow_accepted",
      status: "accepted",
    });

    emitToUser(id, "followRequestResolved", {
      targetUserId: userId,
      accepted: true,
    });

    res.status(200).json({
      message: "Follow request accepted",
      followersCount: me.followers.length,
      accepted: true,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to accept follow request" });
  }
};

const declineFollowRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        actor: id,
        recipient: userId,
        type: "follow_request",
        status: "pending",
      },
      { $set: { status: "declined", read: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Follow request not found" });
    }

    emitToUser(id, "followRequestResolved", {
      targetUserId: userId,
      accepted: false,
    });

    res.status(200).json({ message: "Follow request declined", declined: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to decline follow request" });
  }
};

const cancelFollowRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const result = await Notification.deleteMany({
      actor: userId,
      recipient: id,
      type: "follow_request",
      status: "pending",
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Follow request not found" });
    }

    res.status(200).json({ message: "Follow request cancelled", cancelled: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to cancel follow request" });
  }
};

const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;

    const notifications = await Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("actor", "firstName lastName profilePic");

    // Mark as read (badge is driven by pendingCount, not read state)
    await Notification.updateMany(
      { recipient: userId, read: false },
      { $set: { read: true } }
    );

    const pendingCount = await Notification.countDocuments({
      recipient: userId,
      type: "follow_request",
      status: "pending",
    });

    res.status(200).json({
      notifications: notifications.map((n) => ({
        _id: n._id,
        actor: n.actor
          ? {
              _id: n.actor._id,
              firstName: n.actor.firstName,
              lastName: n.actor.lastName,
              profilePic: n.actor.profilePic,
            }
          : null,
        type: n.type,
        status: n.status,
        createdAt: n.createdAt,
      })),
      pendingCount,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to get notifications" });
  }
};


const getUserPosts = async(req, res) =>{
  try {
    
    const {id} = req.params;

    if(!mongoose.Types.ObjectId.isValid(id)){
      return res.status(400).send("Invalid user id");
    }

    const posts = await Post.find({user:id})
    .sort({createdAt: -1})
    .populate("user", "name avatar");

    
    if(!posts || posts.length === 0){
      return res.status(400).send("User has no posts");
    }

    res.status(200).json({posts});

  } catch (error) {
    console.log(error);
    res.status(500).send("Failed to get user posts");
  }
}

const getProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Get user with basic info
    const user = await User.findById(id)
      .select("_id firstName lastName email profilePic bio followers following postCount views createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Check if it's own profile
    const isOwnProfile = currentUserId && currentUserId.toString() === id.toString();
    
    // Check if current user follows this profile
    const isFollowing = currentUserId
      ? user.followers.some(followerId => 
          followerId.toString() === currentUserId.toString()
        )
      : false;

    // Check if current user has a pending follow request to this profile
    const followRequestPending = currentUserId
      ? await hasPendingRequest(currentUserId, id)
      : false;

    // Get posts count (you can also get limited posts here if needed)
    const postCount = await Post.countDocuments({ user: id });

    res.status(200).json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePic: user.profilePic,
        bio: user.bio,
        views: user.views || 0,
        followersCount: user.followers?.length || 0,
        followingCount: user.following?.length || 0,
        postCount: postCount,
        isFollowing,
        followRequestPending,
        createdAt: user.createdAt
      },
      isOwnProfile
    });

  } catch (error) {
    console.error("Profile error:", error);
    res.status(500).json({ message: "Failed to fetch profile" });
  }
};

const getFollowers = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?.id;

    const user = await User.findById(id).populate({
      path: "followers",
      model: "User",
      select: "firstName lastName profilePic",
    });

    if (!user) {
      return res.status(404).send("User not found");
    }

    const me = currentUserId
      ? await User.findById(currentUserId).select("following")
      : null;
    const meFollowing = me ? me.following.map((u) => u.toString()) : [];

    const followerIds = user.followers.map((f) => f._id.toString());

    const pendingSet = new Set();
    if (currentUserId && followerIds.length) {
      const pendingDocs = await Notification.find({
        actor: currentUserId,
        recipient: { $in: followerIds },
        type: "follow_request",
        status: "pending",
      }).select("recipient");
      pendingDocs.forEach((n) => pendingSet.add(n.recipient.toString()));
    }

    const followers = user.followers.map((f) => ({
      _id: f._id,
      firstName: f.firstName,
      lastName: f.lastName,
      profilePic: f.profilePic,
      isCurrentUser: f._id.toString() === currentUserId?.toString(),
      isFollowing: meFollowing.includes(f._id.toString()),
      followRequestPending: pendingSet.has(f._id.toString()),
    }));

    res.status(200).json({ followers });
  } catch (error) {
    console.log(error);
    res.status(500).send("Failed to get followers");
  }
};

const getFollowing = async (req, res) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?.id;

    const user = await User.findById(id).populate({
      path: "following",
      model: "User",
      select: "firstName lastName profilePic",
    });

    if (!user) {
      return res.status(404).send("User not found");
    }

    const me = currentUserId
      ? await User.findById(currentUserId).select("following")
      : null;
    const meFollowing = me ? me.following.map((u) => u.toString()) : [];

    const userIds = user.following.map((f) => f._id.toString());

    const pendingSet = new Set();
    if (currentUserId && userIds.length) {
      const pendingDocs = await Notification.find({
        actor: currentUserId,
        recipient: { $in: userIds },
        type: "follow_request",
        status: "pending",
      }).select("recipient");
      pendingDocs.forEach((n) => pendingSet.add(n.recipient.toString()));
    }

    const following = user.following.map((f) => ({
      _id: f._id,
      firstName: f.firstName,
      lastName: f.lastName,
      profilePic: f.profilePic,
      isCurrentUser: f._id.toString() === currentUserId?.toString(),
      isFollowing: meFollowing.includes(f._id.toString()),
      followRequestPending: pendingSet.has(f._id.toString()),
    }));

    res.status(200).json({ following });
  } catch (error) {
    console.log(error);
    res.status(500).send("Failed to get following");
  }
};

const getSuggestedUsers = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).send("Unauthorized");
    }

    const currUser = await User.findById(userId).select("following followers");

    const pendingDocs = await Notification.find({
      actor: userId,
      type: "follow_request",
      status: "pending",
    }).select("recipient");
    const pendingIds = pendingDocs.map((n) => n.recipient.toString());

    const excludeIds = [
      userId,
      ...(currUser.following || []).map((u) => u.toString()),
      ...(currUser.followers || []).map((u) => u.toString()),
      ...pendingIds,
    ];

    const suggestedUsers = await User.find({
      _id: { $nin: excludeIds },
    })
      .limit(20)
      .select("firstName lastName profilePic bio");

    const result = suggestedUsers.map((u) => ({
      _id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      profilePic: u.profilePic,
      bio: u.bio,
      isCurrentUser: false,
      isFollowing: false,
      followRequestPending: false,
    }));

    res.status(200).json({ suggestedUsers: result });
  } catch (error) {
    console.log(error);
    res.status(500).send("Failed to get suggested users");
  }
};

const getUserProfile = async(req, res)=>{

  try{
    const {id} = req.params;
    const currentUserId = req.user?.id;

    if(!mongoose.Types.ObjectId.isValid(id)){
      return res.status(404).send("Invalid user profile id");
    }

    const user = await User.findById(id)
      .select("_id firstName lastName followers following postCount profilePic views bio createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Get user's posts
    const posts = await Post.find({ user: id })
      .sort({ createdAt: -1 })
      .populate("user", "firstName lastName profilePic");

    const isFollowing = currentUserId
      ? user.followers.some(followerId => 
          followerId.toString() === currentUserId.toString()
        )
      : false;

    // Check if current user has a pending follow request to this profile
    const followRequestPending = currentUserId
      ? await hasPendingRequest(currentUserId, id)
      : false;

    // Calculate counts
    const followersCount = user.followers?.length || 0;
    const followingCount = user.following?.length || 0;
    const postCount = posts.length;

    res.status(200).json({
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        profilePic: user.profilePic,
        bio: user.bio,
        views: user.views || 0,
        followersCount,
        followingCount,
        postCount,
        isFollowing,
        followRequestPending,
        createdAt: user.createdAt
      },
      posts
    });
    
  }catch(error){
    res.status(500).send("Failed to fetch user profile");
  }
}



const searchUsers = async (req, res) => {
  try {
    const currentUserId = req.user?.id;
    const q = (req.query.q || "").trim();

    if (!q) {
      return res.status(200).json({ users: [] });
    }

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const users = await User.find({
      _id: { $ne: currentUserId },
      $or: [{ firstName: regex }, { lastName: regex }],
    })
      .limit(20)
      .select("firstName lastName profilePic bio");

    const me = currentUserId
      ? await User.findById(currentUserId).select("following")
      : null;
    const meFollowing = me ? me.following.map((u) => u.toString()) : [];

    const ids = users.map((u) => u._id.toString());

    const pendingSet = new Set();
    if (currentUserId && ids.length) {
      const pendingDocs = await Notification.find({
        actor: currentUserId,
        recipient: { $in: ids },
        type: "follow_request",
        status: "pending",
      }).select("recipient");
      pendingDocs.forEach((n) => pendingSet.add(n.recipient.toString()));
    }

    const result = users.map((u) => ({
      _id: u._id,
      firstName: u.firstName,
      lastName: u.lastName,
      profilePic: u.profilePic,
      bio: u.bio,
      isCurrentUser: false,
      isFollowing: meFollowing.includes(u._id.toString()),
      followRequestPending: pendingSet.has(u._id.toString()),
    }));

    res.status(200).json({ users: result });
  } catch (error) {
    console.log(error);
    res.status(500).send("Failed to search users");
  }
};

module.exports = { getProfile, getAllProfiles, updateProfile, followUser, 
  unfollowUser, getUserPosts, getFollowers, getFollowing, getSuggestedUsers, getUserProfile,
  acceptFollowRequest, declineFollowRequest, cancelFollowRequest, getNotifications,
  searchUsers
};
