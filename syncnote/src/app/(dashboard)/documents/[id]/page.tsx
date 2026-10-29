
"use client";

import { RxCounterClockwiseClock } from "react-icons/rx";
import { RiSparklingLine } from "react-icons/ri";
import { FaArrowUp } from "react-icons/fa";
import { useGetAllNotes, useUpdateNote } from "@/hooks/useNote";
import { use, useEffect, useRef, useState } from "react";
import NoteEditor from "@/components/editor/NoteEditor";
import { db } from "@/db/db";
import { useDispatch } from "react-redux";
import {
  setNoteSaveStatus,
  type SaveStatus,
} from "@/store/slices/editorSlice";

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const { data: notes, isPending, isError } = useGetAllNotes();
  const updateNote = useUpdateNote();
  const dispatch = useDispatch();

  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncInProgress = useRef(false);
  const retryDelay = useRef(2000);

  const [editorContent, setEditorContent] = useState("");

  const [mobilePanel, setMobilePanel] = useState<
    "comments" | "history" | "ai" | null
  >(null);

  const project = notes?.find((note) => note.id === Number(id));
  const noteId = project?.id;

  // Update the status for this specific note.
  function updateStatus(status: SaveStatus) {
    if (noteId === undefined) return;

    dispatch(
      setNoteSaveStatus({
        noteId,
        status,
      })
    );
  }

  // --------------------------------------------------
  // 1. Synchronize a pending local version with Laravel
  // --------------------------------------------------
  async function syncLocalNote() {
    const currentId = noteId;

    if (currentId === undefined || syncInProgress.current) {
      return;
    }

    syncInProgress.current = true;
    let failed = false;

    try {
      while (true) {
        const localNote = await db.notes.get(currentId);

        if (!localNote) break;

        // This version has already reached the server.
        if (localNote.syncedAt === localNote.updatedAt) {
          updateStatus("synced");
          break;
        }

        updateStatus("syncing");

        // Upload the version currently stored in Dexie.
        await updateNote.mutateAsync({
          id: currentId,
          title: localNote.title,
          content: localNote.content,
        });




        // Mark it synced only if the local version has not changed
        // while the server request was in progress.
        const markedSynced = await db.transaction(
          "rw",
          db.notes,
          async () => {
            const latest = await db.notes.get(currentId);

            if (
              !latest ||
              latest.updatedAt !== localNote.updatedAt ||
              latest.content !== localNote.content
            ) {
              return false;
            }

            await db.notes.update(currentId, {
              syncedAt: localNote.updatedAt,
            });

            return true;
          }
        );



        if (markedSynced) {
          updateStatus("synced");
          retryDelay.current = 2000;

          if (retryTimeout.current) {
            clearTimeout(retryTimeout.current);
            retryTimeout.current = null;
          }

          break;
        }

        // The note changed during the request.
        // Loop again to upload the newer local version.
      }
    } catch (error) {
      failed = true;

      console.error(
        "Server sync failed. Local copy is preserved:",
        error
      );

      updateStatus("sync-error");

      // Retry automatically while this page remains open.
      if (!retryTimeout.current) {
        const delay = retryDelay.current;
        retryDelay.current = Math.min(delay * 2, 30000);

        console.log(
          `Retrying server sync in ${delay / 1000} seconds`
        );

        retryTimeout.current = setTimeout(() => {
          retryTimeout.current = null;
          void syncLocalNote();
        }, delay);
      }
    } finally {
      syncInProgress.current = false;
    }

    // Catch edits made just as the previous sync was ending.
    if (!failed) {
      const latest = await db.notes.get(currentId);

      if (latest && latest.syncedAt !== latest.updatedAt) {
        void syncLocalNote();
      }
    }
  }

  // --------------------------------------------------
  // 2. Save locally first, then synchronize
  // --------------------------------------------------
  async function saveNote(newContent: string) {
    const currentId = noteId;
    const currentTitle = project?.title;

    if (currentId === undefined || currentTitle === undefined) {
      return;
    }

    const updatedAt = new Date().toISOString();

    try {
      // No syncedAt means this version is waiting to be synchronized.
      await db.notes.put({
        id: currentId,
        title: currentTitle,
        content: newContent,
        updatedAt,

      });

      updateStatus("saved-locally");
    } catch (error) {
      console.error("Local save failed:", error);
      updateStatus("local-error");
      return;
    }

    // If a sync is already running, its loop will pick up this edit.
    if (!syncInProgress.current) {
      await syncLocalNote();
    }
  }

  // --------------------------------------------------
  // 3. Load local content and resume pending synchronization
  // --------------------------------------------------
  useEffect(() => {

    let cancelled = false;

    async function loadLocalNote() {
      if (!project) return;

      try {
        const localNote = await db.notes.get(project?.id);

        if (cancelled) return;

        // An existing local copy takes priority, even when its
        // content is an empty editor document.
        if (localNote) {
          setEditorContent(localNote.content);

          if (localNote.syncedAt === localNote.updatedAt) {
            updateStatus("synced");
          } else {
            updateStatus("saved-locally");
            void syncLocalNote();
          }

          return;
        }

        // No local copy exists, so initialize it from the server.
        const content = project?.content || "<p></p>";
        const timestamp = new Date().toISOString();

        await db.notes.put({
          id: project.id,
          title: project.title,
          content,
          updatedAt: timestamp,
          syncedAt: timestamp,
        });

        if (cancelled) return;

        setEditorContent(content);
        updateStatus("synced");
      } catch (error) {
        console.error("Failed to load local note:", error);

        if (!cancelled) {
          updateStatus("local-error");
          setEditorContent(project.content || "<p></p>");
        }
      }
    }

    void loadLocalNote();

    return () => {
      cancelled = true;
    };
  }, [project]);

  // --------------------------------------------------
  // 4. Retry synchronization when the browser reconnects
  // --------------------------------------------------
  useEffect(() => {
    function handleOnline() {
      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
        retryTimeout.current = null;
      }

      retryDelay.current = 2000;
      void syncLocalNote();
    }

    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("online", handleOnline);
    };
  }, [noteId]);

  // --------------------------------------------------
  // 5. Clean up timers when leaving the page
  // --------------------------------------------------
  useEffect(() => {
    return () => {
      if (saveTimeout.current) {
        clearTimeout(saveTimeout.current);
      }

      if (retryTimeout.current) {
        clearTimeout(retryTimeout.current);
      }
    };
  }, []);

  // All hooks are above these returns.
  if (isPending) {
    return <div>Loading note...</div>;
  }

  if (isError) {
    return <div>Failed to load note.</div>;
  }

  if (!project) {
    return <div>Note not found.</div>;
  }

  // --------------------------------------------------
  // 6. Debounce editor changes
  // --------------------------------------------------
  function handleEditorChange(newContent: string) {
    updateStatus("saving");

    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    saveTimeout.current = setTimeout(() => {
      void saveNote(newContent);
    }, 500);
  }


  return (
    <div className="relative flex h-[calc(100dvh-var(--header-height,6rem))] min-h-0 flex-col md:h-full md:flex-row">
      {/* Editor */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col px-3 py-3 sm:px-6 sm:py-6 md:h-[89vh]">
        {editorContent && (
          <NoteEditor
            content={editorContent}
            onChange={handleEditorChange}
          />
        )}
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-l bg-white md:flex">
        {/* Version History */}
        <div className="m-6 flex flex-row items-center justify-between rounded-lg border bg-primary/10 p-2">
          <div className="flex items-center gap-1 text-gray-700">
            <RxCounterClockwiseClock />
            <span className="text-sm">Version History</span>
          </div>

          <span className="rounded bg-blue-100 p-1 text-xs">
            v1.0
          </span>
        </div>

        {/* Comments */}
        <div className="flex flex-col gap-2 border-t border-gray-300 p-6">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-800">Comments</span>
            <p className="rounded bg-blue-100 px-2 py-1 text-xs">
              3 New
            </p>
          </div>
        </div>

        {/* Sync AI */}
        <div className="mt-auto flex flex-col gap-2 border-t border-gray-300 p-4">
          <div className="flex items-center gap-1">
            <RiSparklingLine className="text-primary" />
            <span className="font-bold text-primary">Sync AI</span>
          </div>

          <div className="relative w-full">
            <textarea
              placeholder="Ask AI to summarize or rewrite..."
              className="h-20 w-full resize-none rounded-lg border border-gray-100 bg-primary/20 p-2 pr-9 text-xs"
            />

            <button
              type="button"
              aria-label="Send to Sync AI"
              className="absolute bottom-2 right-2 rounded bg-primary p-1 text-white"
            >
              <FaArrowUp size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile bottom toolbar */}
      <nav
        aria-label="Document tools"
        className="grid grid-cols-3 border-t bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <button
          type="button"
          onClick={() =>
            setMobilePanel((current) =>
              current === "history" ? null : "history"
            )
          }
          aria-expanded={mobilePanel === "history"}
          className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-gray-700"
        >
          <RxCounterClockwiseClock size={19} />
          History
        </button>

        <button
          type="button"
          onClick={() =>
            setMobilePanel((current) =>
              current === "comments" ? null : "comments"
            )
          }
          aria-expanded={mobilePanel === "comments"}
          className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-gray-700"
        >
          <span className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-5"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z" />
            </svg>
          </span>
          Comments
        </button>

        <button
          type="button"
          onClick={() =>
            setMobilePanel((current) =>
              current === "ai" ? null : "ai"
            )
          }
          aria-expanded={mobilePanel === "ai"}
          className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs text-primary"
        >
          <RiSparklingLine size={20} />
          Sync AI
        </button>
      </nav>

      {/* Mobile slide-up panel */}
      {mobilePanel && (
        <div className="absolute inset-x-0 bottom-14 z-30 max-h-[65%] overflow-y-auto rounded-t-2xl border bg-white p-4 shadow-xl md:hidden">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">
              {mobilePanel === "history"
                ? "Version History"
                : mobilePanel === "comments"
                  ? "Comments"
                  : "Sync AI"}
            </h2>

            <button
              type="button"
              onClick={() => setMobilePanel(null)}
              aria-label="Close panel"
              className="rounded-md px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              Close
            </button>
          </div>

          {mobilePanel === "history" && (
            <div className="rounded-lg border bg-primary/10 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span>Version History</span>
                <span className="rounded bg-blue-100 px-2 py-1 text-xs">
                  v1.0
                </span>
              </div>
            </div>
          )}

          {mobilePanel === "comments" && (
            <div className="text-sm text-gray-600">
              Comments will appear here.
            </div>
          )}

          {mobilePanel === "ai" && (
            <div className="relative">
              <textarea
                placeholder="Ask AI to summarize or rewrite..."
                className="h-28 w-full resize-none rounded-lg border bg-primary/10 p-3 pr-12 text-sm"
              />

              <button
                type="button"
                aria-label="Send to Sync AI"
                className="absolute bottom-2 right-2 rounded bg-primary p-2 text-white"
              >
                <FaArrowUp size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

}
