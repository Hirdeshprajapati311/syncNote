
"use client";

import { RxCounterClockwiseClock } from "react-icons/rx";
import { RiSparklingLine } from "react-icons/ri";
import { FaArrowUp } from "react-icons/fa";

import { useAskNote, useGetAllNotes, useSummarizeNote, useUpdateNote } from "@/hooks/useNote";
import { use, useEffect, useRef, useState } from "react";
import NoteEditor from "@/components/editor/NoteEditor";
import { db } from "@/db/db";
import { useDispatch } from "react-redux";

import {
  setNoteSaveStatus,
  type SaveStatus,
} from "@/store/slices/editorSlice";
import { ConversationMessage } from "@/utils/types";
import { getConversation, saveConversation } from "@/db/aiConversation.db";

type PanelType = "comments" | "ai" | "history";

type AIAction =
  | "summarize"
  | "key-points"
  | "action-items"
  | "improve";

const quickActions: {
  label: string;
  value: AIAction;
  description: string;
}[] = [
    {
      label: "Summarize",
      value: "summarize",
      description: "Create a concise summary of this note.",
    },
    {
      label: "Key Points",
      value: "key-points",
      description: "Extract the most important points.",
    },
    {
      label: "Action Items",
      value: "action-items",
      description: "Find tasks and things to follow up on.",
    },
    {
      label: "Improve Writing",
      value: "improve",
      description: "Improve clarity and readability.",
    },
  ];

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

function AIAssistantPanel({
  noteTitle,
  noteId
}: {
  noteTitle: string;
  noteId: number;
}) {
  const [prompt, setPrompt] = useState("");
  const summarizeNote = useSummarizeNote();
  const askNote = useAskNote();

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  const isThinking = summarizeNote.isPending || askNote.isPending;

  const messagesEndRef = useRef<HTMLDivElement>(null);

  function addMessage(role: ChatMessage["role"], content: string) {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role,
        content
      }
    ]);
  }

  useEffect(() => {
    let isActive = true;

    async function loadConversation() {
      setIsLoadingHistory(true);

      try {
        const conversation = await getConversation(noteId);

        if (isActive) {
          setMessages(conversation?.messages ?? []);
        }
      } catch (error) {
        console.error("Failed to load AI conversation:", error);
      } finally {
        if (isActive) {
          setIsLoadingHistory(false);
        }
      }
    }

    loadConversation();

    return () => {
      isActive = false;
    };
  }, [noteId]);

  useEffect(() => {
    if (isLoadingHistory) return;

    const timeoutId = window.setTimeout(async () => {
      try {
        await saveConversation(noteId, messages);
        console.log("AI conversation saved!");
      } catch (error) {
        console.error("Failed to save AI conversation:", error);
      }
    }, 500);
    return () => {
      window.clearTimeout(timeoutId);
    }

  }, [messages, noteId, isLoadingHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isThinking]);


  function getConversationHistory(): ConversationMessage[] {
    return messages.map(({ role, content }) => ({
      role,
      content,
    }))
  }

  async function handleQuickAction(action: AIAction) {
    if (isThinking || isLoadingHistory) return;

    const selected = quickActions.find(
      (item) => item.value === action
    );

    if (!selected) return;

    if (action === "summarize") {
      const question = selected.description;
      addMessage('user', question);
      try {
        const response = await summarizeNote.mutateAsync(Number(noteId));
        addMessage("assistant", response.summary)
      } catch (error) {
        addMessage("assistant", "I couldn't generate the summary. Please try again.")
      }
    } else {
      const question = selected.description;
      const history = getConversationHistory();

      addMessage("user", question);

      try {
        const response = await askNote.mutateAsync({
          id: noteId,
          question,
          history
        });
        addMessage('assistant', response.answer);
      } catch (error) {
        addMessage("assistant", "I couldn't generate the summary. Please try again.")
      }
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isThinking || !prompt.trim() || isLoadingHistory) return;


    const question = prompt.trim()

    const history = getConversationHistory();

    addMessage("user", question);
    setPrompt("");


    try {
      const response = await askNote.mutateAsync({
        id: noteId,
        question,
        history
      });
      addMessage("assistant", response.answer)
    } catch (error) {
      addMessage('assistant', "I couldn't process that request. Please try again.")
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">

      {/* AI Header */}
      <div className="flex items-center justify-between border-b px-4 py-4">

        <div className="hidden md:flex items-center gap-2">
          <RiSparklingLine className="text-primary text-xl" />

          <div>


            <p className="text-[11px] text-gray-500">
              Your personal writing assistant
            </p>
          </div>
        </div>

        <span className="rounded-full bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">
          AI Assistant
        </span>

      </div>

      {/* AI Conversation Area */}
      {isLoadingHistory ? (
        <div className="flex min-h-0 flex-1 items-center justify-center text-sm text-gray-500">
          Loading conversation...
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">

          {/* Welcome Message */}
          <div className="flex items-start gap-2">

            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <RiSparklingLine className="text-primary" />
            </div>

            <div className="flex flex-col gap-1">

              <span className="text-xs font-semibold text-gray-800">
                Sync AI
              </span>

              <div className="rounded-xl rounded-tl-none bg-gray-100 p-3 text-sm text-gray-700">
                Hello! I can help you understand, summarize and
                improve your notes.

                <p className="mt-2 text-xs text-gray-500">
                  What would you like to do with "{noteTitle}"?
                </p>
              </div>

            </div>
          </div>

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"
                }`}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl p-3 text-sm ${message.role === "user"
                  ? "rounded-tr-none bg-primary text-white"
                  : "rounded-tl-none bg-gray-100 text-gray-700"
                  }`}
              >
                {message.content}
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex items-start gap-2">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <RiSparklingLine className="animate-pulse text-primary" />
              </div>

              <div className="rounded-xl rounded-tl-none bg-gray-100 px-4 py-3">
                <div className="flex items-center gap-1">
                  <span className="size-1.5 animate-bounce rounded-full bg-gray-400" />
                  <span className="size-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:150ms]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-gray-400 [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}


          {/* Quick Actions */}
          {messages.length === 0 && (
            <div className="ml-10 flex flex-col gap-2">

              <p className="text-xs font-semibold text-gray-500">
                QUICK ACTIONS
              </p>

              <div className="grid grid-cols-2 gap-2">

                {quickActions.map((action) => (
                  <button
                    key={action.value}
                    type="button"
                    disabled={isThinking || isLoadingHistory}
                    onClick={() => handleQuickAction(action.value)}
                    className="rounded-lg cursor-pointer border border-gray-200 p-2 text-left text-xs font-medium text-gray-700 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                  >
                    <span className="flex items-center gap-1.5">
                      <RiSparklingLine className="text-primary" />
                      {action.label}
                    </span>
                  </button>
                ))}

              </div>
            </div>
          )}
          {/* loading indicator */}
          {(isThinking) && (
            <div ref={messagesEndRef} className="ml-10 rounded-lg bg-gray-100 p-3 text-sm text-gray-500">
              <RiSparklingLine className="mr-2 inline animate-pulse text-primary" />
              Analyzing your note...
            </div>
          )}


        </div>

      )
      }

      {/* Prompt Composer */}
      <div className="shrink-0 border-t bg-white p-4">

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">

          <textarea
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
            }}
            disabled={isThinking}
            placeholder="Ask AI to summarize, rewrite or explain..."
            rows={3}
            className="w-full resize-none rounded-xl border border-gray-200 bg-primary/5 p-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/10"
          />

          <div className="flex items-center justify-between">

            <span className="text-[10px] text-gray-400">
              AI can make mistakes. Review generated content.
            </span>

            <button
              type="submit"
              disabled={!prompt.trim() || isThinking || isLoadingHistory}

              aria-label="Send to Sync AI"
              className="flex size-9 items-center justify-center cursor-pointer rounded-lg bg-primary text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FaArrowUp size={15} />
            </button>

          </div>

        </form>

      </div>

    </div >
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const {
    data: notes,
    isPending,
    isError,
  } = useGetAllNotes();

  const updateNote = useUpdateNote();
  const dispatch = useDispatch();

  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncInProgress = useRef(false);
  const retryDelay = useRef(2000);

  const [editorContent, setEditorContent] = useState("");

  const [mobilePanel, setMobilePanel] =
    useState<PanelType | null>(null);

  const project = notes?.find(
    (note) => note.id === Number(id)
  );

  const [sidebarWidth, setSidebarWidth] = useState(30);
  const [widthLoaded, setWidthLoaded] = useState(false);
  const isResizing = useRef(false);
  const noteId = project?.id;


  // Resizing
  function handleResizeStart(e: React.PointerEvent<HTMLDivElement>) {
    isResizing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  }


  function clampWidth(width: number) {
    return Math.min(55, Math.max(20, width));
  }

  function handleResize(e: React.PointerEvent<HTMLDivElement>) {
    if (!isResizing.current) return;

    const container = e.currentTarget.parentElement;
    if (!container) return;

    const rect = container.getBoundingClientRect();

    const newWidth =
      ((rect.right - e.clientX) / rect.width) * 100;

    setSidebarWidth(clampWidth(newWidth));
  }

  function handleResizeEnd() {
    isResizing.current = false;
  }

  useEffect(() => {
    const savedWidth = localStorage.getItem("syncnote-sidebar-width");

    if (savedWidth !== null) {
      const parsedWidth = Number(savedWidth);

      if (Number.isFinite(parsedWidth)) {
        setSidebarWidth(clampWidth(parsedWidth));
      }
    }

    setWidthLoaded(true);
  }, []);

  useEffect(() => {
    if (!widthLoaded) return;

    localStorage.setItem(
      "syncnote-sidebar-width",
      String(sidebarWidth)
    );
  }, [sidebarWidth, widthLoaded]);

  // Update save status.
  function updateStatus(status: SaveStatus) {
    if (noteId === undefined) return;

    dispatch(
      setNoteSaveStatus({
        noteId,
        status,
      })
    );
  }

  // ---------------------------------------------
  // 1. Synchronize local note with Laravel
  // ---------------------------------------------

  async function syncLocalNote() {
    const currentId = noteId;

    if (
      currentId === undefined ||
      syncInProgress.current
    ) {
      return;
    }

    syncInProgress.current = true;
    let failed = false;

    try {
      while (true) {
        const localNote = await db.notes.get(currentId);

        if (!localNote) break;

        if (localNote.syncedAt === localNote.updatedAt) {
          updateStatus("synced");
          break;
        }

        updateStatus("syncing");

        await updateNote.mutateAsync({
          id: currentId,
          title: localNote.title,
          content: localNote.content,
        });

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
      }
    } catch (error) {
      failed = true;

      console.error(
        "Server sync failed. Local copy is preserved:",
        error
      );

      updateStatus("sync-error");

      if (!retryTimeout.current) {
        const delay = retryDelay.current;

        retryDelay.current = Math.min(
          delay * 2,
          30000
        );

        retryTimeout.current = setTimeout(() => {
          retryTimeout.current = null;
          void syncLocalNote();
        }, delay);
      }
    } finally {
      syncInProgress.current = false;
    }

    if (!failed) {
      const latest = await db.notes.get(currentId);

      if (
        latest &&
        latest.syncedAt !== latest.updatedAt
      ) {
        void syncLocalNote();
      }
    }
  }

  // ---------------------------------------------
  // 2. Save locally first, then synchronize
  // ---------------------------------------------

  async function saveNote(newContent: string) {
    const currentId = noteId;
    const currentTitle = project?.title;

    if (
      currentId === undefined ||
      currentTitle === undefined
    ) {
      return;
    }

    const updatedAt = new Date().toISOString();

    try {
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

    if (!syncInProgress.current) {
      await syncLocalNote();
    }
  }

  // ---------------------------------------------
  // 3. Load local note
  // ---------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function loadLocalNote() {
      if (!project) return;

      try {
        const localNote = await db.notes.get(project.id);

        if (cancelled) return;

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

        const content = project.content || "<p></p>";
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

  // ---------------------------------------------
  // 4. Retry synchronization on reconnect
  // ---------------------------------------------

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

  // ---------------------------------------------
  // 5. Cleanup
  // ---------------------------------------------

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

  // ---------------------------------------------
  // 6. Loading states
  // ---------------------------------------------

  if (isPending) {
    return <div>Loading note...</div>;
  }

  if (isError) {
    return <div>Failed to load note.</div>;
  }

  if (!project) {
    return <div>Note not found.</div>;
  }

  const projectTitle = project.title;
  const projectID = project?.id;

  // ---------------------------------------------
  // 7. Debounced editor changes
  // ---------------------------------------------

  function handleEditorChange(newContent: string) {
    updateStatus("saving");

    if (saveTimeout.current) {
      clearTimeout(saveTimeout.current);
    }

    saveTimeout.current = setTimeout(() => {
      void saveNote(newContent);
    }, 500);
  }

  // ---------------------------------------------
  // 8. Sidebar content
  // ---------------------------------------------

  function renderSidebarContent(panel: PanelType) {
    if (panel === "ai") {
      return <AIAssistantPanel noteId={projectID} noteTitle={projectTitle} />;
    }

    if (panel === "comments") {
      return (
        <div className="flex flex-1 flex-col gap-4 p-5">

          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-800">
              Comments
            </h3>

            <span className="rounded bg-blue-100 px-2 py-1 text-xs">
              3 New
            </span>
          </div>

          <div className="rounded-lg border border-dashed p-5 text-center text-sm text-gray-400">
            Comments will appear here.
          </div>

        </div>
      );
    }

    return (
      <div className="p-5">

        <div className="flex items-center justify-between rounded-lg border bg-primary/10 p-3">
          <span className="text-sm font-medium">
            Version History
          </span>

          <span className="rounded bg-blue-100 px-2 py-1 text-xs">
            v1.0
          </span>
        </div>

      </div>
    );
  }


  // ---------------------------------------------
  // 9. Main UI
  // ---------------------------------------------

  return (
    <div className="relative flex h-[calc(100dvh-var(--header-height,6rem))] min-h-0 flex-col overflow-hidden md:flex-row">

      {/* Editor */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain px-3 py-3 sm:px-6 sm:py-6">

        {editorContent && (
          <NoteEditor
            content={editorContent}
            onChange={handleEditorChange}
          />
        )}

      </div>

      <div
        role="separator"
        aria-label="Resize AI sidebar"
        aria-orientation="vertical"
        aria-valuemin={20}
        aria-valuemax={55}
        aria-valuenow={sidebarWidth}
        onPointerDown={handleResizeStart}
        onPointerMove={handleResize}
        onPointerUp={handleResizeEnd}
        onPointerCancel={handleResizeEnd}
        className="group hidden md:flex w-2 shrink-0 cursor-col-resize items-center justify-center bg-gray-100 hover:bg-primary/10 active:bg-primary/20 touch-none transition-colors"
      >
        <div className="h-10 w-1 rounded-full bg-gray-300 transition-colors group-hover:bg-primary group-active:bg-primary" />
      </div>
      {/* Desktop Sidebar */}
      <aside
        style={{
          width: `${sidebarWidth}%`,
          flex: `0 0 ${sidebarWidth}%`,
        }}
        className="hidden h-full min-h-0 shrink-0 flex-col overflow-hidden border-l bg-white md:flex"
      >

        {/* Version History */}
        <button
          type="button"
          onClick={() => setMobilePanel("history")}
          className="m-5 flex items-center justify-between rounded-lg border bg-primary/10 p-3 text-left transition hover:bg-primary/15"
        >
          <span className="flex items-center gap-2 text-sm text-gray-700">
            <RxCounterClockwiseClock size={18} />
            Version History
          </span>

          <span className="rounded bg-blue-100 px-2 py-1 text-xs">
            v1.0
          </span>
        </button>

        {/* Sidebar Tabs */}
        <div className="flex items-center gap-1 border-y px-4 py-2">

          <button
            type="button"
            onClick={() => setMobilePanel("comments")}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${mobilePanel === "comments"
              ? "bg-primary/10 text-primary"
              : "text-gray-500 hover:bg-gray-100"
              }`}
          >
            Comments
          </button>

          <button
            type="button"
            onClick={() => setMobilePanel("ai")}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${mobilePanel !== "comments"
              ? "bg-primary/10 text-primary"
              : "text-gray-500 hover:bg-gray-100"
              }`}
          >
            <RiSparklingLine size={17} />
            Sync AI
          </button>

        </div>

        {/* Dynamic Sidebar Workspace */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">

          {renderSidebarContent(
            mobilePanel === "comments"
              ? "comments"
              : "ai"
          )}

        </div>

      </aside>

      {/* Mobile Bottom Toolbar */}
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
          <span className="text-lg">◯</span>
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

      {/* Mobile Slide-up Workspace */}
      {mobilePanel && (
        <div className="absolute inset-x-0 bottom-14 z-30 flex max-h-[75%] min-h-0 flex-col overflow-hidden rounded-t-2xl border bg-white shadow-xl md:hidden">

          {/* Mobile Panel Header */}
          <div className="flex items-center justify-between border-b px-4 py-3">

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
              className="rounded-md px-3 py-2 text-sm text-gray-500 hover:bg-gray-100"
            >
              Close
            </button>

          </div>

          {/* Mobile Dynamic Content */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {renderSidebarContent(mobilePanel)}
          </div>

        </div>
      )}

    </div>
  );
}

