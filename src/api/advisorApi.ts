import type { AdvisorType, Conversation } from "../types/advisor";
import { getSessionCsrfToken } from "./sessionApi";
import { API_ROOT } from "./apiConfig";
import { getAuthToken } from "../services/auth";

const API_URL = API_ROOT;

function authFetch(url: string, init: RequestInit = {}) {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...((init.headers as Record<string, string>) || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  return fetch(url, {
    ...init,
    credentials: "include",
    headers,
  });
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || "Request failed.");
  }
  return res.json();
}

export async function requestAdvisor(
  _sessionId: string,
  advisorType: AdvisorType,
): Promise<Conversation> {
  const csrfToken = await getSessionCsrfToken();
  const result = await fetch(`${API_URL}/advisor/request`, {
  return authFetch(`${BASE_URL}/request`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ advisor_type: advisorType }),
  });
  return handle<Conversation>(result);
}

export async function getConversation(id: string): Promise<Conversation> {
  const result = await fetch(`${API_URL}/conversations/${encodeURIComponent(id)}`, {
    credentials: "include",
  });
  const body = await handle<{ conversation: Conversation }>(result);
  return body.conversation;
export function getConversation(id: string): Promise<Conversation> {
  return authFetch(`${BASE_URL}/conversation/${id}`).then(handle<Conversation>);
}

export async function getConversationsForSession(
  sessionId: string,
): Promise<Conversation[]> {
  const result = await fetch(
    `${API_URL}/advisor/conversations?session_id=${encodeURIComponent(sessionId)}`,
    { credentials: "include" },
  return authFetch(`${BASE_URL}/conversations?session_id=${sessionId}`).then(
    handle<Conversation[]>
  );
  return handle<Conversation[]>(result);
}

export async function sendMessage(
  conversationId: string,
  _sender: "user" | "advisor",
  text: string,
  urgent?: boolean,
): Promise<Conversation> {
  const csrfToken = await getSessionCsrfToken();
  const result = await fetch(
    `${API_URL}/conversations/${encodeURIComponent(conversationId)}/message`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ text, urgent }),
    },
  );
  const body = await handle<{ conversation: Conversation }>(result);
  return body.conversation;
  return authFetch(`${BASE_URL}/conversation/${conversationId}/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sender, text, urgent }),
  }).then(handle<Conversation>);
}

export async function editMessage(
  conversationId: string,
  index: number,
  text: string,
): Promise<Conversation> {
  const token = localStorage.getItem("advisor_token");
  if (!token) throw new Error("Advisor authentication is required.");

  const result = await fetch(
    `${API_URL}/advisor/conversation/${encodeURIComponent(conversationId)}/message/${index}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    },
  );
  return handle<Conversation>(result);
}

export async function clearConversation(
  conversationId: string,
): Promise<Conversation> {
  const token = localStorage.getItem("advisor_token");
  if (!token) throw new Error("Advisor authentication is required.");

  const result = await fetch(
    `${API_URL}/advisor/conversation/${encodeURIComponent(conversationId)}/clear`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return handle<Conversation>(result);
  return authFetch(`${BASE_URL}/conversation/${conversationId}/message/${index}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  }).then(handle<Conversation>);
}

export function clearConversation(conversationId: string): Promise<Conversation> {
  return authFetch(`${BASE_URL}/conversation/${conversationId}/clear`, {
    method: "POST",
  }).then(handle<Conversation>);
}

export async function deleteConversation(
  conversationId: string,
): Promise<{ status: string }> {
  const token = localStorage.getItem("advisor_token");
  if (!token) throw new Error("Advisor authentication is required.");

  const result = await fetch(
    `${API_URL}/advisor/conversation/${encodeURIComponent(conversationId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  return handle<{ status: string }>(result);
}
  return authFetch(`${BASE_URL}/conversation/${conversationId}`, {
    method: "DELETE",
  }).then(handle<{ status: string }>);
}
