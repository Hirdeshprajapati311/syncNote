import Dexie, { Table } from "dexie";

export interface LocalNote {
  id: number;
  title: string;
  content: string;
  updatedAt: string;
  syncedAt?: string;
}

export interface LocalAIConversation {
  noteId: number;
  messages: {
    id: string;
    role: "user" | "assistant";
    content: string;
  }[];
  updatedAt: number;
}

class SyncNoteDB extends Dexie {
  notes!: Table<LocalNote, number>;
  aiConversations!: Table<LocalAIConversation, number>;

  constructor() {
    super("SyncNoteDB");
    this.version(1).stores({
      notes: "id,updatedAt",
    });

    this.version(2).stores({
      notes: "id,updatedAt",
      aiConversations: "noteId,updatedAt",
    });
  }
}

export const db = new SyncNoteDB();
