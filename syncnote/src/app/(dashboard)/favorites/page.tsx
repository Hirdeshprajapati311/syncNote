"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { HiOutlineSparkles } from "react-icons/hi2";
import { FiZap } from "react-icons/fi";
import { BsFillPinFill } from "react-icons/bs";
import { RxStarFilled } from "react-icons/rx";
import { useGetAllNotes, useFavortieToggle } from "@/hooks/useNote";

type Note = {
  id: number;
  title: string;
  content: string;
  is_favorite: boolean;
  updated_at: string;
};

const Page = () => {
  const router = useRouter();

  const {
    data: notes = [],
    isLoading,
    isError,
  } = useGetAllNotes();

  const favoriteToggle = useFavortieToggle();

  // Show only notes marked as favorites.
  const favoriteNotes = useMemo(
    () => notes.filter((note: Note) => note.is_favorite === true),
    [notes]
  );

  const getPreview = (content: string) => {
    const text = (content ?? "")
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return text || "No content yet. Open this note to start writing.";
  };

  const getUpdatedTime = (date: string) => {
    if (!date) return "Recently updated";

    const diff = Date.now() - new Date(date).getTime();

    if (Number.isNaN(diff) || diff < 0) return "Recently updated";

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Updated just now";
    if (minutes < 60) return `Updated ${minutes}m ago`;
    if (hours < 24) return `Updated ${hours}h ago`;
    if (days < 30) return `Updated ${days}d ago`;

    return `Updated ${new Date(date).toLocaleDateString()}`;
  };

  return (
    <div className="mt-4 flex h-screen w-full flex-col gap-10 overflow-y-auto px-6 py-6 lg:mt-10">
      <section className="flex flex-col gap-5">
        <div className="flex items-center gap-3 px-2">
          <span className="text-amber-700">
            <FiZap size={24} />
          </span>

          <div>
            <h1 className="text-xl font-semibold text-gray-800 md:text-2xl">
              Quick Access
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Your favorite notes, all in one place.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-52 animate-pulse rounded-3xl border bg-gray-100"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            Could not load your notes. Please try refreshing the page.
          </div>
        ) : favoriteNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed p-12 text-center">
            <div className="rounded-2xl bg-amber-50 p-4 text-amber-600">
              <RxStarFilled size={30} />
            </div>

            <h2 className="text-lg font-semibold text-gray-800">
              No favorite notes yet
            </h2>

            <p className="max-w-sm text-sm text-gray-500">
              Star a note from your documents page and it will appear here for
              quick access.
            </p>

            <button
              onClick={() => router.push("/documents")}
              className="mt-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
            >
              Browse my documents
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {favoriteNotes.map((note: Note) => (
              <article
                key={note.id}
                onClick={() => router.push(`/documents/${note.id}`)}
                className="group flex cursor-pointer flex-col gap-5 rounded-3xl border border-gray-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-amber-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <HiOutlineSparkles size={24} />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-amber-600">
                      <BsFillPinFill size={21} />
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove ${note.title} from favorites`}
                      title="Remove from favorites"
                      disabled={favoriteToggle.isPending}
                      onClick={(event) => {
                        event.stopPropagation();

                        favoriteToggle.mutate({
                          id: note.id,
                          is_favorite: false,
                        });
                      }}
                      className="rounded-full p-2 text-amber-500 transition hover:bg-amber-50 hover:text-gray-400 disabled:opacity-50"
                    >
                      <RxStarFilled size={21} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <h2 className="line-clamp-2 text-base font-bold text-gray-800 md:text-lg">
                    {note.title || "Untitled note"}
                  </h2>

                  <p className="line-clamp-3 text-sm leading-6 text-gray-500">
                    {getPreview(note.content)}
                  </p>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  <p className="text-xs text-gray-500">
                    {getUpdatedTime(note.updated_at)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Page;