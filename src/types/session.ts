export type Language = "am" | "om" | "en" | "ti";
export type Language = "am" | "om" | "ti" | "en";

export interface Session {
  safelink_id: string;
  account_type?: "anonymous" | "confidential";
  language: Language;
  created_at: string;
}

export interface CreateSessionResponse {
  message: string;
  token?: string;
  role?: "survivor";
  recovery_code?: string;
  session: Session;
}

export interface LoginSessionResponse {
  message: string;
  token?: string;
  role?: "survivor";
  session: Session;
}

export interface GetSessionResponse {
  session: Session;
}
