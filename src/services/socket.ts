import { io } from "socket.io-client";
import { SOCKET_BASE_URL } from "../api/apiConfig";

const getSocketAuth = () => {
  const path = window.location.pathname;
  if (path.startsWith("/admin")) {
    return {
      role: "admin",
      token: localStorage.getItem("adminToken") || "",
    };
  }
  if (path.startsWith("/advisor")) {
    return {
      role: "advisor",
      token: localStorage.getItem("advisor_token") || "",
    };
  }
  return {};
};

const socket = io(SOCKET_BASE_URL, {
  autoConnect: false,
  transports: ["websocket", "polling"],
  withCredentials: true,
  auth: (callback) => callback(getSocketAuth()),
});

export const connectSocket = () => {
  socket.auth = getSocketAuth();
  if (socket.connected) socket.disconnect();
  socket.connect();
};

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
