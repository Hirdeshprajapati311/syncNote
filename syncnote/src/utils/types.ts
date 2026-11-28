export interface Note {
  id: number;
  user_id: number;
  title: string;
  content: string;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

export interface NoteSummaryResponse {
  summary: string;
  cached: boolean;
}

export type ConversationMessage = {
  role: "user" | "assistant";
  content: string;
};

export interface NoteAskResponse {
  answer: string;
}

export interface ShareLink {
  id: number;
  permission: "viewer";
}

export interface CreateShareResponse {
  message: string;
  share: ShareLink;
  token: string;
}

export interface ExistingShareLink {
  id: number;
  permission: "viwer";
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
  is_active: boolean;
}

export interface SharedNote {
  note: {
    id: number;
    title: string;
    content: string;
  };
  permission: "viewer";
}
