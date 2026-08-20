---
tags:
  - api
---

# API Endpoints

Base URL: `http://localhost:3000`. All routes except login/register/health require a JWT cookie (`token`). Auth middleware: `userMiddleware`.

## Auth — `/user`

| Method | Path | Handler | Notes |
| --- | --- | --- | --- |
| POST | `/user/register` | register | Signs up + sets cookie |
| POST | `/user/login` | login | Sets cookie |
| POST | `/user/logout` | logout | Clears cookie (auth) |
| GET | `/user/check` | — | Auth check |
| GET | `/user/all` | getAllUsers | Excludes me + users who blocked me |
| POST | `/user/block` | blockUser | Body: `{ userId }` |
| POST | `/user/unblock` | unblockUser | Body: `{ userId }` |
| POST | `/user/admin/register` | adminRegister | Needs admin cookie |

## Posts — `/posts`

| Method | Path | Handler | Notes |
| --- | --- | --- | --- |
| POST | `/posts/` | createPost | `multipart` field `media` |
| GET | `/posts/feed` | getFeed | All posts, newest first |
| GET | `/posts/user/:id/posts` | getUserPosts | Posts by a user |
| GET | `/posts/reels` | getReels | Video-only, `?skip=&limit=` |
| GET | `/posts/explore` | getExplorePosts | `?skip=&limit=&type=video` |
| GET | `/posts/saved` | getSavedPosts | My saved posts |
| PUT | `/posts/:id/save` | toggleSavePost | Save/unsave |
| GET | `/posts/:id` | getPost | Single post |
| PUT | `/posts/:id/like` | likePost | Like/unlike |
| POST | `/posts/:id/comment` | commentOnPost | Body: `{ text }` |
| DELETE | `/posts/:id` | deletePost | Owner only |

> Static paths (`/feed`, `/reels`, `/explore`, `/saved`) are registered before `/:id` so they aren't swallowed as an id.

## Profile — `/profile`

| Method | Path | Handler |
| --- | --- | --- |
| GET | `/profile/getAllProfiles` | getAllProfiles |
| GET | `/profile/getProfile/:id` | getProfile |
| GET | `/profile/getUserProfile/:id` | getUserProfile (includes posts) |
| GET | `/profile/getUserPosts/:id` | getUserPosts |
| PUT | `/profile/updateProfile/:id` | updateProfile (with `upload.single('profilePic')`) |
| POST | `/profile/follow/:id` | followUser (creates a follow_request) |
| POST | `/profile/unfollow/:id` | unfollowUser |
| GET | `/profile/followers/:id` | getFollowers |
| GET | `/profile/following/:id` | getFollowing |
| GET | `/profile/suggested` | getSuggestedUsers |
| GET | `/profile/search?q=` | searchUsers |
| GET | `/profile/notifications` | getNotifications |
| POST | `/profile/follow-request/:id/accept` | acceptFollowRequest |
| POST | `/profile/follow-request/:id/decline` | declineFollowRequest |
| POST | `/profile/follow-request/:id/cancel` | cancelFollowRequest |

> Route note: update is `PUT /updateProfile/:id` and all `/profile/...` GET/POST paths are distinct segments, so there's no `:id` catch-all swallowing them.

## Chat — `/chat`

| Method | Path | Handler |
| --- | --- | --- |
| POST | `/chat/conversation` | createConversation |
| GET | `/chat/conversation/:userId` | getUserConversations |
| POST | `/chat/message` | sendMessage |
| GET | `/chat/message/:conversationId` | getMessages |
| DELETE | `/chat/message/:messageId` | deleteMessage (sender only, soft) |
| POST | `/chat/message/reaction` | toggleReaction |
| POST | `/chat/upload` | Upload chat media (Cloudinary) |

## Comments — `/comments`

| Method | Path | Handler |
| --- | --- | --- |
| POST | `/comments/:postId` | commentOnPost |
| GET | `/comments/:postId` | getCommentsByPost |
| DELETE | `/comments/:commentId` | deleteComment (author only) |

## Misc

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/health` | Server status |

See also: [[Models]]
