"use client";

import { useParams } from "next/navigation";
import NoteEditor from "@/components/editor/NoteEditor";
import { useGetSharedNote } from "@/hooks/useNote";


export default function SharedNotePage() {
  const params = useParams();
  const token = params.token as string;

  const { data, isLoading, isError } = useGetSharedNote(token);

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col bg-muted/30">
        <header className="flex h-16 items-center border-b bg-background px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-lg font-bold">S</span>
            </div>
            <span className="text-lg font-semibold">SyncNote</span>
          </div>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

          <p className="text-sm text-muted-foreground">
            Loading your shared document...
          </p>
        </div>
      </main>
    );
  }

  if (isError || !data) {
    return (
      <main className="flex min-h-screen flex-col bg-muted/30">
        <header className="flex h-16 items-center border-b bg-background px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-lg font-bold">S</span>
            </div>
            <span className="text-lg font-semibold">SyncNote</span>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-4">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <span className="text-3xl">🔒</span>
            </div>

            <h1 className="text-2xl font-bold">
              This link is unavailable
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              This shared document may have been revoked, expired,
              or the link may be incorrect.
            </p>

            <p className="mt-6 text-xs text-muted-foreground">
              Shared with SyncNote
            </p>
          </div>
        </div>
      </main>
    );
  }


  console.log("SHARED NOTE RESPONSE:", data);

  return (
    <main className="min-h-screen bg-muted/30">

      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <span className="text-lg font-bold">S</span>
            </div>

            <span className="text-lg font-semibold tracking-tight">
              SyncNote
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Read only
          </div>

        </div>
      </header>

      {/* Document */}
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">

        <div className="rounded-xl border bg-background shadow-sm">

          <div className="border-b px-6 py-8 sm:px-10">

            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Shared document
            </p>

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {data.note.title}
            </h1>

            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <span>🔒</span>
              Anyone with this link can view
            </div>

          </div>

          <div className="px-6 py-8 sm:px-10">
            <NoteEditor
              content={data.note.content}
              readOnly={true}
            />
          </div>

        </div>

        <footer className="mt-8 text-center text-xs text-muted-foreground">
          Shared with SyncNote
        </footer>

      </div>
    </main>
  );
}