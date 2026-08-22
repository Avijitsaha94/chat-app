# Chat API Documentation

Base REST URL: `https://frontend-task-chatapp.onrender.com/api`
WebSocket origin: `https://frontend-task-chatapp.onrender.com` (root, **not** `/api`)

> The provided OpenAPI spec is intentionally request-only — it documents
> endpoints, methods, and request bodies, but not response shapes. Everything
> below marked **Response** is my own interpretation, based on the schema
> names and standard REST conventions, verified against the live API.
> Field names should be double-checked against actual responses before
> relying on them in production.

## Authentication

All endpoints except `POST /auth/login` and `GET /health` require:

```
Authorization: Bearer <token>
```

For the WebSocket connection, pass the same token via the Socket.io handshake:

```js
io("https://frontend-task-chatapp.onrender.com", { auth: { token } });
```

---

## Auth

### `POST /auth/login`
Log in, or register automatically if the phone number is new.

**Request body**
```json
{ "phone": "+8801XXXXXXXXX", "name": "Avi Saha" }
```

**Response**
```json
{
  "token": "jwt-string",
  "user": { "id": "u_1", "name": "Avi Saha", "phone": "+8801XXXXXXXXX" }
}
```

### `GET /auth/me`
Returns the currently authenticated user.

**Response**
```json
{ "id": "u_1", "name": "Avi Saha", "phone": "+8801XXXXXXXXX" }
```

---

## Users

### `GET /users/search?q=<query>`
Search users by name or phone number (partial match).

**Response**
```json
[{ "id": "u_2", "name": "Rafi", "phone": "+8801YYYYYYYYY" }]
```

---

## Conversations

### `GET /conversations`
List all conversations (direct + group) for the current user, most recent first.

**Response**
```json
[
  {
    "id": "c_1",
    "type": "direct",
    "participants": [{ "id": "u_1", "name": "Avi", "phone": "..." }, { "id": "u_2", "name": "Rafi", "phone": "..." }],
    "lastMessage": { "id": "m_9", "conversationId": "c_1", "senderId": "u_2", "text": "hey", "createdAt": "2026-08-22T10:00:00Z" },
    "updatedAt": "2026-08-22T10:00:00Z"
  }
]
```

### `POST /conversations`
Start (or fetch, if it already exists) a direct conversation with another user.

**Request body**
```json
{ "userId": "u_2" }
```

**Response**: a `Conversation` object (as above, `type: "direct"`).

### `GET /conversations/{id}/messages`
Full message history for a conversation, chronological order.

**Response**
```json
[{ "id": "m_1", "conversationId": "c_1", "senderId": "u_1", "text": "hi", "createdAt": "2026-08-22T09:59:00Z" }]
```

---

## Groups

A group is a `Conversation` with `type: "group"`, three or more members, a
`name`, and one or more `admins` (creator starts as admin).

### `POST /conversations/group`
**Request body**
```json
{ "name": "Project Team", "participantIds": ["u_2", "u_3"] }
```
**Response**: a `Conversation` object with `type: "group"`, `name`, and `admins: ["u_1"]`.

### `POST /conversations/{id}/participants`
Add members (admin-only).
```json
{ "userIds": ["u_4"] }
```

### `DELETE /conversations/{id}/participants/{userId}`
Remove a member, or leave the group (self-removal, no admin check needed).

### `POST /conversations/{id}/admins`
Promote a member to admin (admin-only).
```json
{ "userId": "u_4" }
```

### `PATCH /conversations/{id}`
Rename a group (admin-only).
```json
{ "name": "New Name" }
```

---

## Messages

### `POST /messages`
Send a message (works for both direct and group conversations). REST fallback
for when the socket isn't connected — the socket event is preferred for
lower latency.

**Request body**
```json
{ "conversationId": "c_1", "text": "hello" }
```
**Response**: the created `Message`.

---

## WebSocket (Socket.io)

Connect to the root origin (not `/api`), with the JWT in the handshake auth.
An invalid/missing token is rejected at connection time.

| Direction | Event | Payload |
|---|---|---|
| client → server | `message:send` | `{ conversationId, text }` (+ optional ack callback) |
| server → client | `message:new` | `Message` — a new message in a conversation you're in |
| server → client | `conversation:updated` | `Conversation` — a group you're in changed (created, renamed, membership/admin changes) |

---

## System

### `GET /health`
Health check, no auth required.
