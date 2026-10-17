import { ApiRoutes } from "@/utils/apiRoutes";
import { axiosInstance } from "@/utils/axiosInstance";
import { Note } from "@/utils/types";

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
