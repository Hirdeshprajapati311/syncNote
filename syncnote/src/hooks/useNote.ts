import {
  askNoteApi,
  createNoteApi,
  deleteNoteApi,
  getAllNotesApi,
  getSharedNoteApi,
  getShareLinksApi,
  revokeShareApi,
  shareNoteApi,
  summarizeNoteApi,
  updateNoteApi,
} from "@/services/note.api";
import { ConversationMessage, Note, NoteAskResponse } from "@/utils/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export const useGetAllNotes = () => {
  return useQuery({
    queryKey: ["allNotes"],
    queryFn: getAllNotesApi,
  });
};

export const useCreateNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createNoteApi,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["allNotes"],
      });
    },
  });
};

export const useUpdateNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      ...data
    }: {
      id: number;
      title: string;
      content: string;
    }) => updateNoteApi(id, data),

    onSuccess: (_response, variables) => {
      queryClient.setQueryData(["allNotes"], (oldNotes: Note[] | undefined) => {
        if (!oldNotes) return oldNotes;

        return oldNotes.map((note) =>
          note.id === variables.id
            ? {
                ...note,
                title: variables.title,
                content: variables.content,
              }
            : note,
        );
      });
    },
  });
};

export const useFavortieToggle = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, is_favorite }: { id: number; is_favorite: boolean }) =>
      updateNoteApi(id, { is_favorite }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["allNotes"],
      });
      toast.success("Favorite updated successfully!");
    },
    onError: () => {
      toast.error("Failed to update favorite.");
    },
  });
};

export const useDeleteNote = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteNoteApi,

    onMutate: async (id) => {
      await queryClient.cancelQueries({
        queryKey: ["allNotes"],
      });

      const previousNotes = queryClient.getQueryData<Note[]>(["allNotes"]);

      queryClient.setQueryData<Note[]>(["allNotes"], (oldNotes) => {
        return oldNotes?.filter((note) => note.id !== id);
      });

      return { previousNotes };
    },

    onError: (error, id, context) => {
      queryClient.setQueryData(["allNotes"], context?.previousNotes);

      toast.error(error.message);
    },

    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["allNotes"],
      });
    },
    onSuccess: async () => {
      toast.success("Deleted note");
    },
  });
};

export const useCreateNoteAndNavigate = () => {
  const router = useRouter();
  const createNote = useCreateNote();
  const [error, setError] = useState<string | null>(null);

  const handleCreateNote = async () => {
    if (createNote.isPending) return;

    setError(null);

    try {
      const response = await createNote.mutateAsync({
        title: "Untitled note",
        content: "<p></p>",
        is_favorite: false,
      });

      const note = response.note;

      if (!note?.id) {
        throw new Error("The API did not return the newly created note ID.");
      }

      router.push(`/documents/${note.id}`);
    } catch (err) {
      console.error("Failed to create note:", err);

      setError("Couldn't create your note. Please try again.");
    }
  };

  return {
    handleCreateNote,
    isCreating: createNote.isPending,
    error,
  };
};

export const useSummarizeNote = () => {
  return useMutation({
    mutationFn: summarizeNoteApi,
    onError: (error) => {
      toast.error("Failed to generate summary. Please try again.");
      console.error("Summary generation failed:", error);
    },
  });
};

export const useAskNote = () => {
  return useMutation<
    NoteAskResponse,
    Error,
    { id: number; question: string; history: ConversationMessage[] }
  >({
    mutationFn: ({ id, question, history }) =>
      askNoteApi(id, question, history),
    onError: (error) => {
      toast.error("Failed to generate summary. Please try again.");
      console.error("Summary generation failed:", error);
    },
  });
};

export const useShareNote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (noteId: string) => shareNoteApi(noteId),
    onSuccess: (_, noteId) => {
      queryClient.invalidateQueries({
        queryKey: ["shareLinks", noteId],
      });
    },
  });
};

export const useGetShareLinks = (noteId: string, enabled: boolean) => {
  return useQuery({
    queryKey: ["shareLinks", noteId],
    queryFn: () => getShareLinksApi(noteId),
    enabled,
  });
};

export const useRevokeShareLink = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ noteId, shareId }: { noteId: string; shareId: string }) =>
      revokeShareApi(noteId, shareId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["shareLinks", variables.noteId],
      });
    },
  });
};

export const useGetSharedNote = (token: string) => {
  return useQuery({
    queryKey: ["sharedNote", token],
    queryFn: () => getSharedNoteApi(token),
    enabled: !!token,
    retry: false,
  });
};
