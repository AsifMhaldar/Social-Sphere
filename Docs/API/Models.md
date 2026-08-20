---
tags:
  - api
  - models
---

# Models

All models live in `Backend/src/models/` and are Mongoose schemas.

## User — `user.model.js`

| Field | Type | Notes |
| --- | --- | --- |
| firstName | String | required, 3–20 chars |
| lastName | String | 3–20 chars, optional |
| email | String | required, unique, immutable |
| age | Number | 5–80, optional |
| role | String | `user` \| `admin` (default `user`) |
| password | String | required (bcrypt-hashed) |
| profilePic | String | URL, default `""` |
| bio | String | max 500 |
| followers | Array | ids of users |
| following | Array | ids of users |
| postCount | Number | default 0 |
| views | Number | default 0 |
| blocked | Array | ids of users I blocked |
| saved | Array | post ids I bookmarked |
| timestamps | — | createdAt / updatedAt |

## Post — `post.model.js`

| Field | Type | Notes |
| --- | --- | --- |
| user | ObjectId → User | required |
| caption | String | max 500 |
| mediaUrl | String | required |
| publicId | String | Cloudinary public id |
| mediaType | String | `image` \| `video` (required) |
| likes | [ObjectId → User] | |
| timestamps | — | |

## Comment — `comment.model.js`

| Field | Type |
| --- | --- |
| post | ObjectId → Post (required) |
| user | ObjectId → User (required) |
| text | String, max 500 (required) |
| timestamps | — |

## Conversation — `conversation.model.js`

| Field | Type | Notes |
| --- | --- | --- |
| members | [ObjectId → User] | indexed |
| lastMessage | String | preview for the chat list |
| timestamps | — | |

## Message — `message.model.js`

| Field | Type | Notes |
| --- | --- | --- |
| conversationId | ObjectId → Conversation | required |
| sender | ObjectId → User | required |
| text | String | default `""` (not required) |
| post | ObjectId → Post | for shared posts |
| messageType | String | `text` \| `post` \| `image` \| `voice` \| `deleted` |
| imageUrl / audioUrl | String | |
| duration | Number | voice messages |
| seen | Boolean | default false |
| deleted | Boolean | soft-delete flag |
| reactions | [{ user, emoji }] | |
| timestamps | — | |

## Notification — `notification.model.js`

| Field | Type | Notes |
| --- | --- | --- |
| actor | ObjectId → User | required |
| recipient | ObjectId → User | required |
| type | String | `follow_request` \| `follow_accepted` |
| status | String | `pending` \| `accepted` \| `declined` |
| read | Boolean | default false |
| timestamps | — | indexed on `{ recipient, createdAt }` |

See also: [[Endpoints]]
