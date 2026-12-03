import axios from "axios";
import { getAuthToken } from "../services/auth";

const API_BASE = "http://localhost:5000/api";

export type VoiceConversationKind = "conversation" | "admin_advisor";

export interface AudioMetadata {
  duration_ms: number;
  mime_type: string;
  size_bytes: number;
}

export interface SignedAudioResponse {
  success: boolean;
  url: string;
  expires_at: string;
  expires_in_seconds: number;
  mime_type: string;
  duration_ms: number;
}

export interface VoiceAuthContext {
  sessionId?: string;
  token?: string;
}

export function buildVoiceAuthHeaders(auth: VoiceAuthContext): Record<string, string> {
  const headers: Record<string, string> = {};
  const token = auth.token || getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (auth.sessionId) {
    headers["x-session-id"] = auth.sessionId;
  }
  return headers;
}

function getEndpointBase(kind: VoiceConversationKind, conversationId: string): string {
  const encodedId = encodeURIComponent(conversationId);
  return kind === "conversation"
    ? `${API_BASE}/conversations/${encodedId}`
    : `${API_BASE}/advisor-admin-conversations/${encodedId}`;
}

export async function uploadVoiceNote(params: {
  kind: VoiceConversationKind;
  conversationId: string;
  blob: Blob;
  mimeType: string;
  durationMs: number;
  sender: "user" | "advisor" | "admin";
  auth: VoiceAuthContext;
  replyTo?: string | null;
  urgent?: boolean;
  signal?: AbortSignal;
}) {
  const formData = new FormData();
  const ext = params.mimeType.includes("mp4")
    ? "m4a"
    : params.mimeType.includes("ogg")
      ? "ogg"
      : params.mimeType.includes("mpeg")
        ? "mp3"
        : "webm";

  formData.append("audio", params.blob, `voice-note.${ext}`);
  formData.append("mime_type", params.mimeType);
  formData.append("duration_ms", String(Math.round(params.durationMs)));
  formData.append("sender", params.sender);

  if (params.auth.sessionId && !params.auth.token) {
    formData.append("session_id", params.auth.sessionId);
  }
  if (params.replyTo) {
    formData.append("reply_to", params.replyTo);
  }
  if (params.urgent) {
    formData.append("urgent", "true");
  }

  const response = await axios.post(
    `${getEndpointBase(params.kind, params.conversationId)}/audio`,
    formData,
    {
      headers: buildVoiceAuthHeaders(params.auth),
      withCredentials: true,
      signal: params.signal,
    },
  );

  return response.data;
}

export async function fetchSignedAudioUrl(params: {
  kind: VoiceConversationKind;
  conversationId: string;
  messageId: string;
  auth: VoiceAuthContext;
}): Promise<SignedAudioResponse> {
  const base = getEndpointBase(params.kind, params.conversationId);
  const response = await axios.get<SignedAudioResponse>(
    `${base}/messages/${encodeURIComponent(params.messageId)}/audio`,
    {
      headers: buildVoiceAuthHeaders(params.auth),
      withCredentials: true,
    },
  );
  return response.data;
}

export function formatAudioDuration(durationMs?: number | null): string {
  if (!durationMs || !Number.isFinite(durationMs) || durationMs < 0) {
    return "0:00";
  }
  const totalSeconds = Math.max(0, Math.round(durationMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
