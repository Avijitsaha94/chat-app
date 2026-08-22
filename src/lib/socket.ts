import { io, Socket } from "socket.io-client";
import type { ClientToServerEvents, ServerToClientEvents } from "./types";

// The socket lives at the host root, NOT the /api base used for REST.
const SOCKET_ORIGIN =
  process.env.NEXT_PUBLIC_SOCKET_ORIGIN ||
  "https://frontend-task-chatapp.onrender.com";

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

export function getSocket(token: string) {
  if (socket) return socket;

  socket = io(SOCKET_ORIGIN, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
