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

  // TEMP DEBUG — remove before final submission. Confirms the socket
  // actually connects, and logs the raw shape of every incoming event so
  // we can see real field names (e.g. is it "message:new" with a flat
  // Message object, or wrapped differently?).
  socket.on("connect", () => {
    // eslint-disable-next-line no-console
    console.debug("[socket debug] connected:", socket?.id);
  });
  socket.on("connect_error", (err) => {
    // eslint-disable-next-line no-console
    console.debug("[socket debug] connect_error:", err.message);
  });
  socket.on("disconnect", (reason) => {
    // eslint-disable-next-line no-console
    console.debug("[socket debug] disconnected:", reason);
  });
  socket.onAny((event, ...args) => {
    // eslint-disable-next-line no-console
    console.debug(`[socket debug] event "${event}":`, args);
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}