import { db, LocalAIConversation } from "./db";

export async function saveConversation(
  noteId: number,
  messages: LocalAIConversation["messages"],
) {
  await db.aiConversations.put({
    noteId,
    messages,
    updatedAt: Date.now(),
  });
}

export async function getConversation(noteId: number) {
  return await db.aiConversations.get(noteId);
}
