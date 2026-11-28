import { ApiRoutes } from "@/utils/apiRoutes";
import { axiosInstance } from "@/utils/axiosInstance";
import {
  ConversationMessage,
  CreateShareResponse,
  ExistingShareLink,
  Note,
  NoteAskResponse,
  NoteSummaryResponse,
  SharedNote,
} from "@/utils/types";

export const createNoteApi = async (data: {
  title: string;
  content: string;
  is_favorite: boolean;
}) => {
  const response = await axiosInstance.post(ApiRoutes.NOTE.CREATE, data);

  return response.data;
};

export const getAllNotesApi = async (): Promise<Note[]> => {
  const response = await axiosInstance.get(ApiRoutes.NOTE.GET_ALL);
  return response.data.notes;
};

export const updateNoteApi = async (
  id: number,
  data: { title?: string; content?: string; is_favorite?: boolean },
) => {
  const response = await axiosInstance.put(
    ApiRoutes.NOTE.UPDATE(String(id)),
    data,
  );
  return response.data;
};

export const deleteNoteApi = async (id: number) => {
  const response = await axiosInstance.delete(
    ApiRoutes.NOTE.DELETE(String(id)),
  );
  return response.data;
};

// AI
export const summarizeNoteApi = async (
  id: number,
): Promise<NoteSummaryResponse> => {
  const response = await axiosInstance.post(
    ApiRoutes.NOTE.SUMMARIZE(String(id)),
  );
  return response.data;
};

export const askNoteApi = async (
  id: number,
  question: string,
  history: ConversationMessage[],
): Promise<NoteAskResponse> => {
  const response = await axiosInstance.post(ApiRoutes.NOTE.ASK(String(id)), {
    prompt: question,
    history,
  });
  return response.data;
};

// Shared
export const shareNoteApi = async (
  noteId: string,
): Promise<CreateShareResponse> => {
  const response = await axiosInstance.post(ApiRoutes.NOTE.SHARE(noteId));
  return response.data;
};

export const getShareLinksApi = async (
  noteId: string,
): Promise<{ shares: ExistingShareLink[] }> => {
  const response = await axiosInstance.get(ApiRoutes.NOTE.GET_LINK(noteId));
  return response.data;
};

export const revokeShareApi = async (noteId: string, shareId: string) => {
  const response = await axiosInstance.delete(
    ApiRoutes.NOTE.REVOKE_LINK(noteId, shareId),
  );
  return response.data;
};

export const getSharedNoteApi = async (token: string): Promise<SharedNote> => {
  const response = await axiosInstance.get(ApiRoutes.SHARED(token));
  return response.data;
};
