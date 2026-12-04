export type Language = "am" | "om" | "en";

export interface Session {
  safelink_id: string;
  language: Language;
  created_at: string;
}

export interface CreateSessionResponse {
  message: string;
  csrfToken: string;
  session: Session;
}

export interface LoginSessionResponse {
  message: string;
  csrfToken: string;
  session: Session;
}

export interface GetSessionResponse {
  session: Session;
}

export interface SessionMessageResponse {
  message: string;
}
