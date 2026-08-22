import type {
  AddParticipantsRequest,
  Conversation,
  CreateGroupRequest,
  LoginRequest,
  LoginResponse,
  Message,
  PromoteRequest,
  RenameGroupRequest,
  SendMessageRequest,
  StartConversationRequest,
  User,
} from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://frontend-task-chatapp.onrender.com/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

// The live API is MongoDB-backed and returns `_id` instead of `id` on every
// object (confirmed via /auth/login: user comes back as { _id, name, phone,
// createdAt }, no `id` field at all). Rather than touch every component that
// reads `.id`, normalize `_id` -> `id` centrally, recursively, on every
// response — so the rest of the app can keep assuming `.id` everywhere.
export function normalizeIds<T>(value: unknown): T {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeIds(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj)) {
      const newKey = key === "_id" ? "id" : key;
      result[newKey] = normalizeIds(val);
    }
    return result as T;
  }
  return value as T;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body?.message || body?.error || message;
    } catch {
      // response wasn't JSON, keep default message
    }
    throw new ApiError(message, res.status);
  }

  // Some endpoints (e.g. DELETE) may return no content.
  const text = await res.text();
  const parsed = text ? JSON.parse(text) : undefined;

  // TEMP DEBUG — remove before final submission. Logs the raw, un-normalized
  // response so we can see real field names (e.g. senderId vs sender.id).
  // eslint-disable-next-line no-console
  console.debug(`[api debug] ${path} raw response:`, parsed);

  return normalizeIds<T>(parsed);
}

// Some REST APIs wrap list responses in an envelope, e.g.
// { data: [...] } or { conversations: [...] } instead of a bare array.
// This normalizes either shape so the rest of the app can always assume
// a plain array. If your actual response is a bare array, this is a no-op.
function toArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    for (const key of ["data", "conversations", "messages", "users", "items", "results"]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
  }
  // eslint-disable-next-line no-console
  console.warn(
    "[api] Expected an array response but got:",
    value,
    "— update toArray()'s key list in api.ts to match, or check the real response shape."
  );
  return [];
}

export const api = {
  login: (body: LoginRequest) =>
    request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  me: () => request<User>("/auth/me"),

  searchUsers: (query: string) =>
    request<unknown>(`/users/search?q=${encodeURIComponent(query)}`).then(
      (res) => toArray<User>(res)
    ),

  listConversations: () =>
    request<unknown>("/conversations").then((res) => toArray<Conversation>(res)),

  startConversation: (body: StartConversationRequest) =>
    request<Conversation>("/conversations", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getMessages: (conversationId: string) =>
    request<unknown>(`/conversations/${conversationId}/messages`).then((res) =>
      toArray<Message>(res)
    ),

  createGroup: (body: CreateGroupRequest) =>
    request<Conversation>("/conversations/group", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  addParticipants: (conversationId: string, body: AddParticipantsRequest) =>
    request<Conversation>(`/conversations/${conversationId}/participants`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  removeParticipant: (conversationId: string, userId: string) =>
    request<void>(`/conversations/${conversationId}/participants/${userId}`, {
      method: "DELETE",
    }),

  promoteAdmin: (conversationId: string, body: PromoteRequest) =>
    request<Conversation>(`/conversations/${conversationId}/admins`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  renameGroup: (conversationId: string, body: RenameGroupRequest) =>
    request<Conversation>(`/conversations/${conversationId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  sendMessage: (body: SendMessageRequest) =>
    request<Message>("/messages", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};