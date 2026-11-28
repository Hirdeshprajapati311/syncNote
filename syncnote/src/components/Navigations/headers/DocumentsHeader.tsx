
"use client";

import { useEffect, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  CloudCheck,
  CloudOff,
  CloudUpload,
  HardDrive,
  LoaderCircle,
  Pencil,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useParams } from "next/navigation";
import { FaArrowLeft } from "react-icons/fa";
import { IoMdNotificationsOutline } from "react-icons/io";
import { MdOutlinePeopleOutline } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useGetAllNotes, useUpdateNote } from "@/hooks/useNote";
import { db } from "@/db/db";
import {
  setNoteSaveStatus,
  type SaveStatus,
} from "@/store/slices/editorSlice";
import ShareDialog from "@/components/ui/ShareDialog";

const statusConfig: Record<
  SaveStatus,
  {
    label: string;
    detail: string;
    icon: typeof CloudCheck;
    className: string;
    animate: boolean;
  }
> = {
  checking: {
    label: "Checking status…",
    detail: "Checking your local copy and sync state.",
    icon: LoaderCircle,
    className: "text-gray-500",
    animate: true,
  },
  saving: {
    label: "Saving…",
    detail: "Saving your latest edit locally.",
    icon: LoaderCircle,
    className: "text-amber-600",
    animate: true,
  },
  "saved-locally": {
    label: "Saved locally",
    detail: "Your changes are stored in this browser.",
    icon: HardDrive,
    className: "text-amber-600",
    animate: false,
  },
  syncing: {
    label: "Syncing to cloud…",
    detail: "Sending your changes to Laravel.",
    icon: CloudUpload,
    className: "text-blue-600",
    animate: true,
  },
  synced: {
    label: "Synced",
    detail: "The server confirmed this version.",
    icon: CloudCheck,
    className: "text-emerald-600",
    animate: false,
  },
  "local-error": {
    label: "Local save failed",
    detail: "The browser could not save this edit locally.",
    icon: AlertTriangle,
    className: "text-red-600",
    animate: false,
  },
  "sync-error": {
    label: "Sync failed",
    detail: "Your local copy is preserved, but the server update failed.",
    icon: CloudOff,
    className: "text-red-600",
    animate: false,
  },
};

const DocumentsHeader = () => {
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);

  const isEditor = pathname.startsWith("/documents/");

  const rawId = params.id;
  const noteId =
    typeof rawId === "string"
      ? Number(rawId)
      : Array.isArray(rawId)
        ? Number(rawId[0])
        : undefined;

  const { data: notes } = useGetAllNotes();
  const updateNote = useUpdateNote();

  const project = notes?.find((note) => note.id === noteId);

  const saveStatus = useSelector(
    (state: {
      editor: {
        statusByNoteId: Record<number, SaveStatus>;
      };
    }): SaveStatus => {
      if (
        !state.editor ||
        noteId === undefined ||
        !Number.isFinite(noteId)
      ) {
        return "checking";
      }

      return state.editor.statusByNoteId?.[noteId] ?? "checking";
    }
  );

  const status = statusConfig[saveStatus] ?? statusConfig.checking;
  const StatusIcon = status.icon;

  // Title editing state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [titleSaving, setTitleSaving] = useState(false);
  const [titleError, setTitleError] = useState("");

  useEffect(() => {
    setTitleDraft(project?.title ?? "");
  }, [project?.id, project?.title]);

  function cancelTitleEdit() {
    setTitleDraft(project?.title ?? "");
    setTitleError("");
    setIsEditingTitle(false);
  }

  async function saveTitle() {
    if (!project || noteId === undefined || titleSaving) return;

    const newTitle = titleDraft.trim();

    if (!newTitle) {
      setTitleError("Title cannot be empty.");
      return;
    }

    if (newTitle === project.title) {
      setIsEditingTitle(false);
      setTitleError("");
      return;
    }

    setTitleSaving(true);
    setTitleError("");

    const updatedAt = new Date().toISOString();

    try {
      // Save the title to IndexedDB first.
      const localNote = await db.notes.get(noteId);

      await db.notes.put({
        id: noteId,
        title: newTitle,
        content: localNote?.content ?? project.content ?? "<p></p>",
        updatedAt,
      });

      dispatch(
        setNoteSaveStatus({
          noteId,
          status: "saved-locally",
        })
      );

      // Then send the updated title and content to Laravel.
      dispatch(
        setNoteSaveStatus({
          noteId,
          status: "syncing",
        })
      );

      await updateNote.mutateAsync({
        id: noteId,
        title: newTitle,
        content: localNote?.content ?? project.content ?? "<p></p>",
      });

      // Mark the local version synced only if it hasn't changed
      // while the API request was in progress.
      const latest = await db.notes.get(noteId);

      if (latest?.updatedAt === updatedAt && latest.title === newTitle) {
        await db.notes.update(noteId, {
          syncedAt: updatedAt,
        });

        dispatch(
          setNoteSaveStatus({
            noteId,
            status: "synced",
          })
        );
      }

      setIsEditingTitle(false);
    } catch (error) {
      console.error("Failed to save document title:", error);

      // The local copy is preserved if the API request fails.
      const latest = await db.notes.get(noteId).catch(() => undefined);

      dispatch(
        setNoteSaveStatus({
          noteId,
          status: latest ? "sync-error" : "local-error",
        })
      );

      setTitleError(
        latest
          ? "Saved locally, but server sync failed. Try saving again."
          : "Could not save the title locally."
      );
    } finally {
      setTitleSaving(false);
    }
  }


  return (
    <div className="sticky top-0 z-10 flex flex-row justify-between space-x-4 bg-white py-5 pl-12 pr-2 sm:px-2 md:px-6 md:py-6 lg:px-8">
      <div className="flex min-w-0 flex-row gap-0.5 pl-2 md:pl-0">
        {!isEditor && (
          <div className="flex flex-row items-center">
            <Link
              className={`font-lexend ${pathname === "/"
                ? "font-semibold text-primary"
                : "text-gray-600"
                }`}
              href="/"
            >
              SyncNote
            </Link>

            <ChevronRight size={16} className="text-gray-500" />

            <Link
              className={`font-lexend ${pathname === "/documents"
                ? "font-semibold text-primary"
                : "text-gray-600"
                }`}
              href="/documents"
            >
              Documents
            </Link>
          </div>
        )}

        {isEditor && (
          <div className="flex min-w-0 items-center">
            <button
              onClick={() => router.back()}
              className="rounded-full p-2 hover:bg-gray-200"
              aria-label="Back to documents"
            >
              <FaArrowLeft />
            </button>

            <Link
              href="/"
              className="hidden whitespace-nowrap text-xs text-gray-600 sm:block md:text-sm"
            >
              Workspace
            </Link>

            <ChevronRight
              size={16}
              className="mx-1 hidden shrink-0 text-gray-500 sm:block"
            />

            <Link
              href="/documents"
              className="hidden whitespace-nowrap text-xs md:block md:text-sm"
            >
              Project
            </Link>

            <ChevronRight
              size={16}
              className="mx-1 hidden shrink-0 text-gray-500 md:block"
            />

            {isEditingTitle ? (
              <form
                className="flex min-w-0 flex-1 items-center gap-1"
                onSubmit={(event) => {
                  event.preventDefault();
                  void saveTitle();
                }}
              >
                <input
                  autoFocus
                  value={titleDraft}
                  onChange={(event) => setTitleDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") cancelTitleEdit();
                  }}
                  maxLength={200}
                  aria-label="Document title"
                  className="min-w-0 w-full rounded-md border border-gray-300 px-2 py-1 text-sm font-semibold outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />

                <button
                  type="submit"
                  disabled={titleSaving}
                  aria-label="Save title"
                  title="Save title"
                  className="rounded-md p-1.5 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                >
                  {titleSaving ? (
                    <LoaderCircle size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={cancelTitleEdit}
                  disabled={titleSaving}
                  aria-label="Cancel title edit"
                  title="Cancel"
                  className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"
                >
                  <X size={17} />
                </button>
              </form>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setTitleDraft(project?.title ?? "");
                    setTitleError("");
                    setIsEditingTitle(true);
                  }}
                  title="Click to rename document"
                  aria-label="Rename document"
                  className="group flex min-w-0 items-center gap-1 rounded-md px-1.5 py-1 text-left hover:bg-gray-100"
                >
                  <span className="min-w-0 truncate text-xs font-bold md:text-sm">
                    {project?.title ?? "Untitled note"}
                  </span>
                  <Pencil
                    size={14}
                    className="shrink-0 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-row items-center pr-0 md:pr-4">
        {!isMobile && (
          <button
            className="cursor-pointer rounded-full p-2 hover:bg-primary/10"
            onClick={() => router.push("/settings/notifications")}
            aria-label="Notifications"
          >
            <IoMdNotificationsOutline size={24} />
          </button>
        )}

        {!isMobile && isEditor && (
          <div
            className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm ${status.className}`}
            title={status.detail}
            role="status"
            aria-live="polite"
          >
            <StatusIcon
              size={21}
              className={status.animate ? "animate-spin" : ""}
            />
            <span className="hidden lg:inline">{status.label}</span>
          </div>
        )}

        {isEditor && (
          <button
            onClick={() => setIsShareDialogOpen(true)}
            className="cursor-pointer rounded p-2 hover:bg-primary/10"
            aria-label="Collaboration"
          >
            <MdOutlinePeopleOutline size={24} />
          </button>
        )}
      </div>

      {titleError && isEditingTitle && (
        <div
          role="alert"
          className="absolute right-4 top-full z-20 mt-1 rounded-md border border-red-200 bg-white px-3 py-2 text-xs text-red-600 shadow-md"
        >
          {titleError}
        </div>
      )}
      {isEditor && noteId !== undefined && Number.isFinite(noteId) && (
        <ShareDialog
          noteId={String(noteId)}
          isOpen={isShareDialogOpen}
          onClose={() => setIsShareDialogOpen(false)}

        />
      )}
    </div>
  );
};

export default DocumentsHeader;
