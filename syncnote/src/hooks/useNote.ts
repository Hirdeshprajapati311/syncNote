import { db } from "@/db/db";
import {
  createNoteApi,
  deleteNoteApi,
  getAllNotesApi,
  updateNoteApi,
} from "@/services/note.api";
import { Note } from "@/utils/types";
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
  return useMutation({
    mutationFn: ({
      id,
      ...data
    }: {
      id: number;
      title: string;
      content: string;
    }) => updateNoteApi(id, data),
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
