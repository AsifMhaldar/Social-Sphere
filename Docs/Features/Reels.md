---
tags:
  - feature
  - reels
  - plan
---

# Instagram-Style Reels — Implementation Plan

> Moved from `REELS_PLAN.md` at the repo root into this vault.

## Goal
Add an Instagram-style Reels feed: a fullscreen, swipeable, auto-playing video feed where users can like, comment, share, save, and follow creators — all built on the existing post model.

## Current State (what already exists)
- Posts already support video: `Post.mediaType` enum `["image", "video"]`, `mediaUrl`, `likes` (`Backend/src/models/post.model.js`).
- Feed formatting includes `user`, `likesCount`, `isLiked`, `likes` (`Backend/src/controllers/post.controller.js` → `getFeed`).
- Route `/reels` already exists but renders a `<Community />` placeholder (`Frontend/src/App.jsx` line 49).
- Navigation is centralized: `Home.jsx` `navItems` feed the desktop `Sidebar`, `MobileMenu`, and `BottomNav` automatically.
- Reusable pieces ready: `CommentSection` (self-contained comment fetch/post), `ShareModal` (share a post to chat), like API `PUT /posts/:id/like`, follow API `POST /profile/follow/:id` and `/unfollow/:id`.

## Decisions (confirmed)
- **Data source:** new dedicated backend endpoint `GET /posts/reels` (video-only, paginated).
- **What counts as a reel:** all posts with `mediaType === "video"`.
- **Desktop layout:** keep the existing desktop sidebar; Reels renders in a centered phone-width column.
- **Features:** autoplay + mute toggle, double-tap like, comments, share, follow button, save/bookmark, and infinite scroll pagination.

---

## Part 1 — Backend

### 1.1 `Backend/src/models/user.model.js`
Add a `saved` array to hold bookmarked post ids:
```js
saved: {
  type: Array,
  default: []
}
```

### 1.2 `Backend/src/controllers/post.controller.js`
Add three new functions:

**`getReels`** — video-only feed with pagination.
- Read `skip` / `limit` from query (`limit` default 10, max 50).
- Query: `Post.find({ mediaType: "video" }).sort({ createdAt: -1 }).skip(skip).limit(limit + 1)`.
- Fetch the current user's `following` and `saved` arrays to compute per-post flags.
- Format each post exactly like `getFeed`, plus:
  - `user.isFollowing` — `following.includes(post.user._id)`
  - `isSaved` — `saved.includes(post._id)`
- Response: `{ posts, hasMore, nextSkip }` (fetch `limit + 1` to detect if more pages exist).

**`toggleSavePost`** — bookmark/unbookmark.
- Body/param: post `id`.
- Fetch current user, toggle the post id inside `user.saved` (push if missing, pull if present).
- Response: `{ saved: boolean }`.

**`getSavedPosts`** — list of my saved posts.
- `Post.find({ _id: { $in: me.saved } })`, formatted like feed.

### 1.3 `Backend/src/routes/post.route.js`
Add routes **before** the `GET /:id` catch-all so they aren't swallowed as an id:
```js
postRouter.get("/reels", userMiddleware, getReels);
postRouter.get("/saved", userMiddleware, getSavedPosts);
postRouter.put("/:id/save", userMiddleware, toggleSavePost);
```
Export the new controllers.

---

## Part 2 — Frontend

### 2.1 `Frontend/src/utils/postApi.js` (new)
Small API helper module:
```js
export const getReels = (skip, limit) => axiosClient.get("/posts/reels", { params: { skip, limit } });
export const getSavedPosts = () => axiosClient.get("/posts/saved");
export const toggleSavePost = (postId) => axiosClient.put(`/posts/${postId}/save`);
export const likePost = (postId) => axiosClient.put(`/posts/${postId}/like`);
export const followUser = (id) => axiosClient.post(`/profile/follow/${id}`);
export const unfollowUser = (id) => axiosClient.post(`/profile/unfollow/${id}`);
```

### 2.2 `Frontend/src/pages/reels/hooks/useReels.js` (new)
- State: `reels`, `loading`, `hasMore`, `nextSkip`, `error`, `visibleIndex`.
- `fetchPage(reset)` — calls `getReels(skip, limit)`, dedupes by `_id`, appends/returns `hasMore` + `nextSkip`.
- Infinite scroll: IntersectionObserver on a sentinel at the bottom of the feed; when visible and `hasMore`, fetch next page.
- Handlers:
  - `handleLike(postId)` — optimistic toggle, API call, sync count + `isLiked`.
  - `handleSave(postId)` — optimistic toggle, API call, sync `isSaved`.
  - `handleFollow(postId)` — API call, sync `user.isFollowing`.

### 2.3 `Frontend/src/pages/reels/components/ReelItem.jsx` (new)
Single full-screen reel:
- `<video>` with `loop`, `playsInline`, `preload="metadata"`, `object-cover`, full viewport height.
- **Autoplay/pause:** IntersectionObserver (~60% visible) → `video.play()` / `video.pause()`.
- **Muted by default** with a sound toggle button (autoplay-safe).
- **Double-tap to like:** on double-click/double-tap show a scaling heart burst; like only if not already liked.
- **Right action rail:** like (heart + count), comment, share (`ShareModal`), save (bookmark filled/outline), mute/unmute.
- **Bottom-left overlay:** avatar (links to `/getUserProfile/:id`), username, caption, and a **Follow / Following** button (hidden for own posts).
- Bottom gradient overlay for readability.

### 2.4 `Frontend/src/pages/reels/components/ReelCommentSheet.jsx` (new)
- Bottom-sheet overlay for comments, reusing `CommentSection` with the reel's `postId`.
- Close button / backdrop click to dismiss.

### 2.5 `Frontend/src/pages/reels/Reels.jsx` (new)
- Fetch initial page via `useReels`.
- Layout: desktop `Sidebar` + mobile `BottomNav` (reuse from `pages/home/components`) + centered `max-w-sm` column.
- Column: `overflow-y-auto snap-y snap-mandatory`; each reel wrapper `h-screen snap-start`.
- States: loading spinner, "No reels yet" empty state, error message, infinite-scroll sentinel.

### 2.6 Wiring & navigation
- `Frontend/src/App.jsx`: point `/reels` → `<Reels />` (keep `Community` for `/search`).
- `Frontend/src/pages/home/Home.jsx`: add a `Reels` item to `navItems` (lucide `Clapperboard` icon) — appears automatically in `Sidebar` + `MobileMenu`; optionally add to `bottomNavItems`.
- `Frontend/src/pages/Saved.jsx`: replace the placeholder with a grid of `PostItem` loaded from `getSavedPosts()` (supports the Reels bookmark button).

---

## Part 3 — Verification
1. `npx eslint src` and `npm run build` in `Frontend` — no errors.
2. `node --check` on all changed backend files; restart the backend (currently on port 3000).
3. Upload 3–4 test video posts (via existing `PostUpload`).
4. Manual browser test:
   - Swipe/scroll snapping between reels.
   - Autoplay starts for the visible reel; others pause.
   - Mute/unmute toggle works.
   - Double-tap shows the heart burst and likes the post.
   - Comments sheet opens and posts comments.
   - Share sends the reel to a chat.
   - Follow/Following toggles and persists on refresh.
   - Bookmark fills and the reel appears on the Saved page.
   - Infinite scroll loads more reels as you reach the end.

## Notes / Out of scope (first version)
- No reel recording / filters / effects — reels are uploaded videos from the existing composer.
- No nested comment replies.
- Sound is off by default (autoplay policy).
