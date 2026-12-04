import { io } from "socket.io-client";
import { getAuthToken } from "./auth";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "https://backend-tncs.onrender.com";

const socket = io(SOCKET_URL, {
  autoConnect: true,
  withCredentials: true,
  transports: ["websocket", "polling"],
  auth: (cb) => {
    const token = getAuthToken();
    cb(token ? { token } : {});
  },
});

export function disconnectSocket(): void {
  if (socket.connected || socket.active) {
    socket.disconnect();
  }
}

export function reconnectSocket(): void {
  if (socket.connected) {
    socket.disconnect();
  }
  socket.connect();
}

socket.on("connect", () => {
  console.log("[Socket] Connected:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.log("[Socket] Disconnected:", reason);
});

socket.on("connect_error", (error) => {
  console.error("[Socket] Connection error:", error.message);
});

socket.on("user_advisor_error", (data) => {
  console.error("[Socket] User advisor error:", data);
});

export default socket;
