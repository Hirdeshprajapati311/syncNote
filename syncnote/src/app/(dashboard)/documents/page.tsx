"use client"
import { useState } from "react";
import { FaListUl } from "react-icons/fa";
import { RxDashboard } from "react-icons/rx";
import { BsFilterLeft } from "react-icons/bs";
import { FaFolder } from "react-icons/fa";
import { MdFolderShared } from "react-icons/md";
import { BsThreeDots } from "react-icons/bs";
import { Plus } from "lucide-react";
import { useCreateNoteAndNavigate, useDeleteNote, useFavortieToggle, useGetAllNotes } from "@/hooks/useNote";
import { isRecent } from "@/utils/isRecent";
import { useRouter } from "next/navigation";
import { Star, Trash2 } from "lucide-react";
import { Note } from "@/utils/types";

export const recent = [
  { id: 1, title: "Q4 Project Plans", items: "12", size: "42 MB", icon: <FaFolder /> },
  { id: 2, title: "Team Resources", items: "8", size: "165 MB", icon: <MdFolderShared /> },
  { id: 3, title: "Drafting & Design", items: "24", size: "8.4 GB", icon: <FaFolder /> },
  { id: 4, title: "Archive 2023", items: "45", size: "1.2 GB", icon: <FaFolder /> },
]



const documents = [
  { id: 1, title: "Product Specs.md", size: "14 KB", edited: "2h ago" },
  { id: 2, title: "Design_system_v2.figma", size: "24.8 MB", edited: "5h ago" },
  { id: 3, title: "Budget_Forecast_20.csv", size: "1.2 MB", edited: "Yesterday" },
  { id: 4, title: "Investor_Deck_Final.ppt", size: "14.2 MB", edited: "2d ago" },
  { id: 5, title: "Meeting Notes - Jan", size: "8 KB", edited: "4d ago" },
]


interface NoteProps {
  title: string;
  edited: string;
  viewMode: "grid" | "list";
  isFavorite: boolean;
  onClick: () => void;
  onToggleFavorite: () => void;
  onDelete: () => void;
}

export default function DocumentsPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const deleteNote = useDeleteNote();
  const favoriteToggle = useFavortieToggle();
  const router = useRouter();
  const [noteToDelete, setNoteToDelete] = useState<number | null>(null);

  const handleToggleFavorite = async (note: Note) => {
    favoriteToggle.mutate({
      id: note.id,
      is_favorite: !note.is_favorite,
    })

  };

  const handleDeleteNote = (id: number) => {
    setNoteToDelete(id);
  };

  const confirmDeleteNote = () => {
    if (noteToDelete === null) return;

    deleteNote.mutate(noteToDelete, {
      onSuccess: () => {
        setNoteToDelete(null);
      },
    });
  };

  const { data: notes, isLoading, error } = useGetAllNotes();

  const {
    handleCreateNote,
    isCreating,
    error: createError,
  } = useCreateNoteAndNavigate();


  if (isLoading) {
    return <div>Loading notes...</div>;
  }

  if (error) {
    return <div>Failed to load notes</div>;
  }




  const recentNotes = notes?.filter((note) => isRecent(note.updated_at))


  return (
    <div className="mt-4 lg:mt-10 flex flex-col w-full gap-10 py-2 px-6 h-screen overflow-y-auto">

      {/* Personal Workspace */}
      <div className="flex flex-col gap-4 lg:flex-row justify-between">
        <div className="flex flex-col">
          <span className="font-bold text-xl md:text-3xl">Personal Workspace</span>
          <p className="text-xs md:text-sm text-gray-500">14 folders, 128 documents synchronized locally.</p>
        </div>

        <div className="flex flex-row gap-4 lg:self-end">
          <div className="flex flex-row items-center gap-1 p-1 rounded bg-secondary/20">
            <button
              className={`p-2 rounded ${viewMode === "grid" ? "bg-white text-primary" : "text-gray-400"}`}
              onClick={() => setViewMode("grid")}
            >
              <RxDashboard size={15} className="rounded" />
            </button>
            <button
              className={`p-2 rounded ${viewMode === "list" ? "bg-white text-primary" : "text-gray-400"}`}
              onClick={() => setViewMode("list")}
            >
              <FaListUl />
            </button>
          </div>

          <div className="p-2 gap-1 rounded-lg items-center border flex flex-row">
            <BsFilterLeft size={16} />
            <select className="text-sm" name="" id="">
              <option value="">Last Edited</option>
            </select>
          </div>
        </div>
      </div>

      {/* RECENT FOLDERS */}
      {recentNotes && recentNotes.length > 0 && (
        <div className='flex flex-col gap-4'>
          <span className='text-gray-400'>RECENT NOTES</span>
          <div className={`grid ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-4" : "grid-cols-1"} gap-4`}>
            {recentNotes?.map((note) => (
              <NOTE
                key={note.id}
                title={note.title}
                edited={note.updated_at}
                viewMode={viewMode}
                isFavorite={note.is_favorite}
                onClick={() => router.push(`/documents/${note.id}`)}
                onToggleFavorite={() => handleToggleFavorite(note)}
                onDelete={() => handleDeleteNote(note.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* ALL NOTES */}
      <div className='flex flex-col gap-4 mb-10'>
        <span className='text-gray-400'>ALL NOTES</span>
        <div className={`grid ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"} gap-4`}>
          {notes && notes.length > 0 ? (
            notes.map((note) => (
              <NOTE
                key={note.id}
                title={note.title}
                edited={note.updated_at}
                viewMode={viewMode}
                isFavorite={note.is_favorite ?? false}
                onClick={() => router.push(`/documents/${note.id}`)}
                onToggleFavorite={() => handleToggleFavorite(note)}
                onDelete={() => handleDeleteNote(note.id)}
              />
            ))
          ) : (
            <p className="col-span-full py-8 text-center text-gray-500">
              No notes yet. Create your first note to get started!
            </p>
          )}
        </div>
      </div>


      <button
        type="button"
        onClick={handleCreateNote}
        disabled={isCreating}
        aria-label="Create a new note"
        title="Create a new note"
        className="fixed bottom-4 right-4 z-20 flex items-center justify-center rounded-full bg-primary p-4 text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isCreating ? (
          <span className="animate-spin">◌</span>
        ) : (
          <Plus />
        )}
      </button>

      {createError && (
        <p
          role="alert"
          className="fixed bottom-20 right-4 z-20 rounded-lg border bg-white p-3 text-sm text-red-600 shadow"
        >
          {createError}
        </p>
      )}


      {noteToDelete !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deleteNote.isPending) {
              setNoteToDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-note-title"
            aria-describedby="delete-note-description"
            className="w-full max-w-md rounded-2xl border bg-background p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                <Trash2 size={24} />
              </div>

              <div className="flex-1">
                <h2
                  id="delete-note-title"
                  className="text-lg font-semibold"
                >
                  Delete this note?
                </h2>

                <p
                  id="delete-note-description"
                  className="mt-2 text-sm leading-6 text-muted-foreground"
                >
                  This action cannot be undone. Are you sure you want to
                  permanently delete this note?
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleteNote.isPending}
                onClick={() => setNoteToDelete(null)}
                className="rounded-lg border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleteNote.isPending}
                onClick={confirmDeleteNote}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 size={16} />
                {deleteNote.isPending ? "Deleting..." : "Delete note"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const Folder = ({ title, items, size, icon, viewMode }: { title: string, items: string, size: string, icon: React.ReactNode, viewMode: "grid" | "list" }) => {
  if (viewMode === "list") {
    return (
      <div className="p-4 rounded-xl border flex flex-row items-center justify-between bg-white hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded bg-primary/10 text-primary">{icon}</div>
          <div>
            <span className="font-bold truncate">{title}</span>
            <p className="text-sm text-gray-500">{items} items • {size}</p>
          </div>
        </div>
        <button className="text-gray-400"><BsThreeDots size={12} /></button>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl border flex flex-col gap-1 min-w-52 bg-white">
      <div className="flex flex-row items-center justify-between">
        <div className="p-2 rounded bg-primary/10 text-primary">{icon}</div>
        <button className="text-gray-400"><BsThreeDots size={12} /></button>
      </div>
      <span className="mt-3 font-bold truncate">{title}</span>
      <p className="text-sm text-gray-500">{items} items • {size}</p>
    </div>
  );
}


function NoteActions({
  isFavorite,
  onToggleFavorite,
  onDelete,
}: {
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        onClick={(event) => {
          event.stopPropagation();
          onToggleFavorite();
        }}
        className="rounded-lg p-2 transition hover:bg-yellow-50"
      >
        <Star
          size={17}
          className={
            isFavorite
              ? "fill-yellow-400 text-yellow-500"
              : "text-gray-400"
          }
        />
      </button>

      <button
        type="button"
        aria-label="Delete note"
        title="Delete note"
        onClick={(event) => {
          event.stopPropagation();
          onDelete();
        }}
        className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 size={17} />
      </button>
    </div>
  );
}
const NOTE = ({
  title,
  edited,
  viewMode,
  onClick,
  isFavorite,
  onToggleFavorite,
  onDelete,
}: NoteProps) => {
  if (viewMode === "list") {
    return (
      <div
        onClick={onClick}
        className="p-4 cursor-pointer rounded-xl border flex flex-row items-center justify-between gap-3 bg-white hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-primary text-xs font-bold">
            {title.split(".")[1]?.toUpperCase() || "DOC"}
          </div>

          <div className="flex-1 min-w-0">
            <span className="font-bold block truncate">{title}</span>

            <p className="text-sm text-gray-500">
              • Edited{" "}
              {new Date(edited).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>

        <NoteActions
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          onDelete={onDelete}
        />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className="p-4 cursor-pointer rounded-xl border flex flex-col gap-3 min-w-52 bg-white hover:bg-gray-50 transition-colors"
    >
      {/* Note preview and actions */}
      <div className="relative flex flex-col gap-2 h-30 rounded-lg p-4 bg-primary/10">
        <div className="absolute top-1 right-1 z-10">
          <NoteActions
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
          />
        </div>

        <div className="w-30 h-1 bg-gray-300 rounded" />
        <div className="w-30 h-1 bg-gray-300 rounded" />
        <div className="w-20 h-1 bg-gray-300 rounded" />
      </div>

      <div className="flex flex-col">
        <span className="mt-3 font-bold truncate">{title}</span>

        <p className="text-sm text-gray-500">
          Edited{" "}
          {new Date(edited).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>
    </div>
  );
};