# PingBoard — Real-time Chat (Take-Home Assignment)

Live demo (app): `https://chat-app-gray-two-89.vercel.app/login`
Live demo (landing page): `https://chat-app-gray-two-89.vercel.app`
API docs: see [`API.md`](./API.md)

## Tech stack
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Socket.io-client for real-time messaging
- date-fns for timestamp formatting
- Deployed on Vercel

## Setup / run locally

```bash
git clone <repo-url>
cd chat-app
npm install
cp .env.example .env.local   # defaults already point at the live API
npm run dev
```

Open `http://localhost:3000`.

## Project structure

```
src/
  app/
    page.tsx          # landing page (Part 2)
    login/page.tsx     # phone + name login/register
    chat/
      layout.tsx        # route protection
      page.tsx           # sidebar + active chat
  components/
    ConversationList.tsx
    ChatWindow.tsx        # message list, real-time, smart auto-scroll
    MessageBubble.tsx
    MessageInput.tsx
    NewConversationModal.tsx   # search + start direct chat / create group
  contexts/AuthContext.tsx     # token/user state, persisted to localStorage
  lib/
    api.ts     # REST client (auth header injection, error normalization)
    socket.ts  # socket.io client singleton
    types.ts   # shared TS types
```

## Design decisions worth calling out

- **Landing page shares the app's domain** (`/` is the landing page, `/login`
  is the app) rather than being a separate deployment, so one Vercel project
  covers both required links. Noted here as an assumption per the
  instructions' "make a reasonable assumption, note it" guidance.
- **Smart auto-scroll**: the chat window tracks whether the user is within
  ~80px of the bottom. New messages auto-scroll only if they were already
  there; otherwise a small "New messages" pill appears so reading older
  messages is never interrupted.
- **Socket-first sending**: `message:send` is emitted over the socket when
  connected (lower latency, single source of truth via the `message:new`
  echo); REST `POST /messages` is a fallback if the socket isn't connected.
- **Response shapes**: the provided OpenAPI spec documents requests only, not
  responses. Shapes in `types.ts` / `API.md` are my interpretation — verify
  against the live API's actual JSON before treating them as final. [Fill in
  here once you've tested: what matched your assumption, what didn't.]

---

## Part 3 — Thought process write-up

*(Replace the bracketed notes below with your own words before submitting —
this is a starting skeleton, not a final answer. The task explicitly wants
your reasoning, so write it in your own voice.)*

### Architecture & approach (Part 1)
- Next.js App Router + TypeScript for type safety across API responses,
  which mattered here since the response shapes weren't documented.
- Kept state simple (React context + component state) rather than reaching
  for Redux/Zustand — the data model (auth, conversations, messages) is
  small enough that it didn't need a heavier state library, and it keeps the
  code easy to review.
- Socket.io client wrapped as a singleton so only one connection exists
  regardless of how many components need it.
- [Add: any trade-off you'd call out — e.g. why REST fallback for sending,
  why localStorage over cookies, anything you'd have done differently with
  more time.]

### Design choices (Part 2)
- [Explain your reasoning for the landing page's visual direction, color
  palette, and layout choices in your own words.]

### AI tool usage
- [Be specific and honest: which AI tool(s), for which parts (scaffolding,
  types, debugging, this README, API docs draft), and — importantly — what
  you changed, rejected, or wrote yourself instead of accepting AI output
  as-is. This is worth being genuinely candid about; that's literally what
  they're asking for.]

### What I'd improve with more time
- Verify and lock down the real API response shapes (see `API.md` note).
- [Add more: e.g. optimistic sending with rollback, message pagination,
  typing indicators, read receipts, tests.]

### Issues encountered with the given API
- The OpenAPI spec documents requests only, not response bodies — handled by
  inspecting the live API directly and documenting my own interpretation in
  `API.md`.
- [Add anything else you actually ran into once you test against the live
  API — auth edge cases, unexpected fields, pagination, etc. If nothing else
  came up, it's fine to say so.]
