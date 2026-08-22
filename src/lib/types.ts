// NOTE: The API spec is request-focused and does NOT document response bodies.
// These shapes are my best-guess interpretation based on schema/field naming
// conventions in the spec. VERIFY against actual Swagger "Try it out" responses
// and adjust here — this is the single source of truth for shapes, so fixing
// it here fixes typing everywhere.

export interface User {
  id: string;
  name: string;
  phone: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string; // ISO timestamp
}

export type ConversationType = "direct" | "group";

export interface Conversation {
  id: string;
  type: ConversationType;
  name?: string; // groups only
  admins?: string[]; // user ids, groups only
  participants: User[];
  lastMessage?: Message;
  updatedAt: string;
}

export interface LoginRequest {
  phone: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface StartConversationRequest {
  userId: string;
}

export interface CreateGroupRequest {
  name: string;
  participantIds: string[];
}

export interface AddParticipantsRequest {
  userIds: string[];
}

export interface PromoteRequest {
  userId: string;
}

export interface RenameGroupRequest {
  name: string;
}

export interface SendMessageRequest {
  conversationId: string;
  text: string;
}

// Socket.io events
export interface ServerToClientEvents {
  "message:new": (message: Message) => void;
  "conversation:updated": (conversation: Conversation) => void;
}

export interface ClientToServerEvents {
  "message:send": (
    payload: { conversationId: string; text: string },
    ack?: (response: Message) => void
  ) => void;
}
