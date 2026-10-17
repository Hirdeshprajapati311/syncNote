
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


        console.log("Server update succeeded:", {
          id: currentId,
          uploadedUpdatedAt: localNote.updatedAt,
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

        console.log("Was local version marked synced?", {
          id: currentId,
          markedSynced,
        });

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
    <div className="flex h-full flex-row">
      <div className="flex h-[89vh] flex-1 flex-col p-6">
        {editorContent && (
          <NoteEditor
            content={editorContent}
            onChange={handleEditorChange}
          />
        )}
      </div>

      <aside className="flex w-72 flex-col border-l-2 border bg-white">
        {/* Version History */}
        <div className="m-6 flex flex-row justify-between rounded-lg border bg-primary/10 p-2">
          <div className="flex flex-row items-center gap-1 text-gray-700">
            <RxCounterClockwiseClock />
            <span className="text-sm">Version History</span>
          </div>

          <span className="rounded bg-blue-100 p-1 text-xs">
            v1.0
          </span>
        </div>

        {/* Comments */}
        <div className="flex flex-col gap-2 border-t border-gray-300 p-6">
          <div className="flex flex-row items-center justify-between">
            <span className="font-bold text-gray-800">Comments</span>
            <p className="rounded bg-blue-100 px-2 p-1 text-xs">
              3 New
            </p>
          </div>
        </div>

        {/* Sync AI */}
        <div className="mt-auto flex flex-col gap-2 border-t border-gray-300 p-4">
          <div className="flex flex-row gap-1">
            <button className="rounded bg-primary p-1 text-white">
              <RiSparklingLine />
            </button>

            <span className="font-bold text-primary">Sync AI</span>
          </div>

          <div className="relative flex w-full border border-gray-100">
            <textarea
              placeholder="Ask AI to summarize or rewrite..."
              className="h-20 w-full resize-none rounded-lg bg-primary/20 p-2 text-xs"
            />

            <button className="absolute bottom-1 right-1 rounded bg-primary p-1 text-white">
              <FaArrowUp size={16} />
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
