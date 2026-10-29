"use client"
import { useEffect, useMemo, useState } from "react";
import DashboardHeader from "@/components/Navigations/headers/DashboardHeader";
import { IoMdCheckmarkCircle } from "react-icons/io";
import { BiPlusCircle } from "react-icons/bi";
import { HiOutlineSparkles } from "react-icons/hi2";
import { RiFileUploadLine } from "react-icons/ri";
import Image from "next/image";
import { GrDocumentText } from "react-icons/gr";
import { IoMdCode } from "react-icons/io";
import { CiMenuKebab } from "react-icons/ci";
import { CgProfile } from "react-icons/cg";
import { Lightbulb } from "lucide-react";
import { MdOutlineTerminal } from "react-icons/md";
import { MdOutlineColorLens } from "react-icons/md";
import { MdOutlineRocketLaunch } from "react-icons/md";
import { RxCounterClockwiseClock, RxDashboard } from "react-icons/rx";
import { FaListUl } from "react-icons/fa";
import { IoStar } from "react-icons/io5";
import { useGetUser } from "@/hooks/useAuth";
import { useCreateNoteAndNavigate, useGetAllNotes } from "@/hooks/useNote";
import { useRouter } from "next/navigation";
import { formatEditedAt, getNotePreview } from "@/lib/utility";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { Note } from "@/utils/types";
import { db } from "@/db/db";

const CardData = [
  { id: 1, color: "bg-primary text-white!", title: "New Document", text: "Start a fresh thought or draft", image: "/Container.png", icon: <BiPlusCircle size={35} className="text-white" />, textColor: "text-white" },
  { id: 2, color: "bg-success-light", title: "AI Summary", text: "Distill insights from your notes", image: "/Container1.png", icon: <HiOutlineSparkles size={35} className="text-primary" />, textColor: "text-gray-500" },
  { id: 3, color: "bg-white border", title: "Import File", text: "PDF, Markdown, or Word files.", image: "/Container2.png", icon: <RiFileUploadLine size={35} />, textColor: "text-gray-500" }
]

const recentData = [
  { id: 1, icon: <GrDocumentText size={24} />, Title: "Product Strategy 2024", editedAt: "Edited 4 hours ago ", md: "1.3MB" },
  { id: 2, icon: <GrDocumentText size={24} />, Title: "Meeting Notes: Sync Session", editedAt: "Edited 5 hours ago ", md: "456KB" },
  { id: 3, icon: <IoMdCode size={24} />, Title: "API Documentation Drafts", editedAt: "Edited Yesterday ", md: "890KB" }
]

const sharedWithMeData = [
  { id: 1, title: "Project Aurora Roadmap", text: "shared by Mike Chen" },
  { id: 2, title: "Marketing Budget Q4", text: "Shared by Mike Chen" },
  { id: 3, title: "June Editorial Calendar", text: "Shared by Jenny Wilson" }
]

const favoriteDocs = [
  {
    id: 1,
    title: "Vision Statement",
    text: "Refining the core mission and value proposition",
    icon: <Lightbulb size={24} />,
  },
  {
    id: 2,
    title: "Developer Guidelines",
    text: "Coding standards and architectural",
    icon: <MdOutlineTerminal size={24} />,
  },
  {
    id: 3,
    title: "Brand Identity",
    text: "Colors, typography and tone of voice guides",
    icon: <MdOutlineColorLens size={24} />,
  },
  {
    id: 4,
    title: "Launch Checklist",
    text: "Final steps before the global release",
    icon: <MdOutlineRocketLaunch size={24} />,
  },
]

const page = () => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const router = useRouter();

  const statusByNoteId = useSelector(
    (state: RootState) => state.editor.statusByNoteId
  );

  const [pendingLocalCount, setPendingLocalCount] = useState(0);

  const [checkingLocalNotes, setCheckingLocalNotes] = useState(true);


  const { data: user } = useGetUser();



  const {
    data: notes = [],
    isPending: notesLoading,
    isError: notesError,
  } = useGetAllNotes();


  useEffect(() => {
    let cancelled = false;

    async function checkLocalNotes() {
      setCheckingLocalNotes(true);

      try {
        const localNotes = await db.notes.toArray();

        if (cancelled) return;

        const pending = localNotes.filter(
          (note) => note.syncedAt !== note.updatedAt
        ).length;

        setPendingLocalCount(pending);
      } catch (error) {
        console.error("Failed to check local sync status:", error);
      } finally {
        if (!cancelled) {
          setCheckingLocalNotes(false);
        }
      }
    }

    void checkLocalNotes();

    return () => {
      cancelled = true;
    };
  }, []);

  const { handleCreateNote, isCreating } =
    useCreateNoteAndNavigate();

  // Most recently edited notes first.
  const recentNotes = useMemo(
    () =>
      [...notes]
        .sort(
          (a, b) =>
            new Date(b.updated_at).getTime() -
            new Date(a.updated_at).getTime()
        )
        .slice(0, 3),
    [notes]
  );

  // Only notes marked as favorites.
  const favoriteNotes = useMemo(
    () =>
      [...notes]
        .filter((note) => note.is_favorite === true)
        .sort(
          (a, b) =>
            new Date(b.updated_at).getTime() -
            new Date(a.updated_at).getTime()
        ),
    [notes]
  );


  const noteStatuses = notes.map(
    (note) => statusByNoteId[note.id]
  );

  const hasSyncError = noteStatuses.includes("sync-error");
  const hasLocalError = noteStatuses.includes("local-error");
  const isSyncing = noteStatuses.includes("syncing");

  const hasLocalChanges =
    pendingLocalCount > 0 ||
    noteStatuses.includes("saved-locally");

  const syncSummary = hasLocalError
    ? {
      title: "Local save failed",
      description: "Some changes could not be saved locally.",
      color: "border-red-500",
      iconColor: "text-red-500",
      icon: "error",
    }
    : hasSyncError
      ? {
        title: "Sync interrupted",
        description: "Local changes are preserved. Retrying sync.",
        color: "border-amber-500",
        iconColor: "text-amber-500",
        icon: "error",
      }
      : isSyncing
        ? {
          title: "Syncing changes",
          description: "Uploading local changes to the server.",
          color: "border-blue-500",
          iconColor: "text-blue-500",
          icon: "sync",
        }
        : checkingLocalNotes
          ? {
            title: "Checking sync",
            description: "Checking for pending local changes.",
            color: "border-gray-400",
            iconColor: "text-gray-500",
            icon: "sync",
          }
          : hasLocalChanges
            ? {
              title: "Changes waiting to sync",
              description: `${pendingLocalCount} local note${pendingLocalCount === 1 ? "" : "s"} awaiting synchronization.`,
              color: "border-amber-500",
              iconColor: "text-amber-500",
              icon: "error",
            }
            : {
              title: "Sync complete",
              description: "No pending local changes detected.",
              color: "border-green-500",
              iconColor: "text-green-500",
              icon: "success",
            };


  useEffect(() => {
    console.log("Sync card state:", {
      title: syncSummary.title,
      checkingLocalNotes,
      pendingLocalCount,
      noteStatuses,
      hasLocalChanges,
      isSyncing,
      hasSyncError,
      hasLocalError,
    });
  }, [
    syncSummary.title,
    checkingLocalNotes,
    pendingLocalCount,
    statusByNoteId,
    notes,
  ]);


  return (
    <div className="bg-primary/3">
      <DashboardHeader />

      <div className="w-full px-2 sm:px-2 md:px-4 lg:px-8 py-4 overflow-y-auto flex flex-col gap-10">
        <div className="flex flex-col-reverse md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col font-lexend">
            <span className="text-2xl md:text-3xl lg:text-5xl font-bold">
              Good morning{user?.name ? `, ${user.name}` : ""}
            </span>
            <p className="text-gray-500 text-sm md:text-lg">Here is what's happening with your notes today</p>
          </div>

          {/* Sync status */}
          <div
            className={`flex self-end flex-row p-4 rounded-lg shadow-lg border-l-4 gap-2 items-center ${syncSummary.color}`}
          >
            {syncSummary.icon === "success" ? (
              <IoMdCheckmarkCircle
                size={24}
                className={syncSummary.iconColor}
              />
            ) : syncSummary.icon === "sync" ? (
              <span className="animate-spin">
                <RxCounterClockwiseClock
                  size={24}
                  className={syncSummary.iconColor}
                />
              </span>
            ) : (
              <IoMdCheckmarkCircle
                size={24}
                className={syncSummary.iconColor}
              />
            )}

            <div className="flex flex-col">
              <h1 className="font-lexend font-semibold">
                {syncSummary.title}
              </h1>
              <p className="text-gray-500 text-xs">
                {syncSummary.description}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CardData.map((data) => (
            <Card
              key={data.id}
              color={data.color}
              title={data.title}
              text={data.text}
              image={data.image}
              icon={data.icon}
              textColor={data.textColor}
              onClick={
                data.title === "New Document"
                  ? handleCreateNote
                  : undefined
              }
              disabled={
                data.title === "New Document" && isCreating
              }
              buttonText={
                data.title === "New Document" && isCreating
                  ? "Creating..."
                  : data.title
              }
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          {/* Recent Documents */}
          <RecentDocs
            notes={recentNotes}
            isLoading={notesLoading}
            isError={notesError}
            onViewAll={() => router.push("/documents")}
            onOpenNote={(id) => router.push(`/documents/${id}`)}
          />

          {/* Shared With Me */}
          <SharedWithMe />
        </div>

        {/* Favorite Documents */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-row justify-between items-center px-4">
            <span className="text-lg md:text-2xl text-gray-600">Favorite Documents</span>

            <div className="flex flex-row items-center gap-1 p-1 rounded bg-secondary/20">
              <button
                className={`p-1 rounded ${viewMode === "grid" ? "bg-white text-primary" : "text-gray-400"}`}
                onClick={() => setViewMode("grid")}
              >
                <RxDashboard size={15} />
              </button>
              <button
                className={`p-1 rounded ${viewMode === "list" ? "bg-white text-primary" : "text-gray-400"}`}
                onClick={() => setViewMode("list")}
              >
                <FaListUl />
              </button>
            </div>
          </div>

          <div
            className={`grid ${viewMode === "grid"
              ? "grid-cols-2 lg:grid-cols-4"
              : "grid-cols-1"
              } gap-1 md:gap-4`}
          >
            {notesLoading ? (
              <p className="col-span-full p-4 text-sm text-gray-500">
                Loading favorites...
              </p>
            ) : notesError ? (
              <p className="col-span-full p-4 text-sm text-red-500">
                Could not load favorite documents.
              </p>
            ) : favoriteNotes.length === 0 ? (
              <div className="col-span-full rounded-2xl border bg-white p-6">
                <p className="font-medium text-gray-700">
                  No favorite documents yet.
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Star a document to keep it close at hand.
                </p>
                <button
                  onClick={() => router.push("/documents")}
                  className="mt-3 text-sm font-semibold text-primary hover:underline"
                >
                  Browse my documents
                </button>
              </div>
            ) : (
              favoriteNotes.slice(0, 4).map((note) => (
                <FavoriteCards
                  key={note.id}
                  title={note.title || "Untitled note"}
                  text={getNotePreview(note.content)}
                  icon={<GrDocumentText size={24} />}
                  viewMode={viewMode}
                  onClick={() => router.push(`/documents/${note.id}`)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default page;

const FavoriteCards = ({
  title,
  text,
  icon,
  viewMode,
  onClick,
}: {
  title: string;
  text: string;
  icon: React.ReactNode;
  viewMode: "grid" | "list";
  onClick: () => void;
}) => {
  if (viewMode === "list") {
    return (
      <button
        type="button"
        onClick={onClick}
        className="w-full rounded-4xl bg-white border gap-4 p-4 flex flex-row items-center justify-between hover:bg-gray-50 transition-colors text-left"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="shrink-0 bg-primary/20 text-primary rounded-lg p-2">
            {icon}
          </div>

          <div className="flex flex-col min-w-0">
            <span className="font-bold text-base md:text-xl truncate">
              {title}
            </span>
            <p className="text-xs md:text-base text-gray-500 truncate">
              {text || "No preview available"}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-primary">
          <IoStar size={24} />
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-4xl mb-4 bg-white col-span-1 border gap-4 p-4 md:p-6 flex flex-col text-left hover:bg-gray-50 transition-colors"
    >
      <div className="flex w-full flex-row justify-between">
        <div className="bg-primary/20 text-primary rounded-lg p-2">
          {icon}
        </div>

        <div className="text-primary">
          <IoStar size={24} />
        </div>
      </div>

      <div className="flex flex-col min-w-0">
        <span className="font-bold text-base md:text-xl truncate">
          {title}
        </span>
        <p className="text-xs md:text-base text-gray-500 line-clamp-2">
          {text || "No preview available"}
        </p>
      </div>
    </button>
  );
};

const RecentDocs = ({
  notes,
  isLoading,
  isError,
  onViewAll,
  onOpenNote,
}: {
  notes: Note[];
  isLoading: boolean;
  isError: boolean;
  onViewAll: () => void;
  onOpenNote: (id: number) => void;
}) => {
  return (
    <div className="flex flex-col col-span-1 md:col-span-3 rounded-4xl gap-1 md:gap-4 min-w-36">
      <div className="flex flex-row justify-between px-1 items-center">
        <h1 className="text-lg md:text-2xl text-gray-800">
          Recent Documents
        </h1>

        <button
          onClick={onViewAll}
          className="font-semibold font-lexend text-secondary cursor-pointer text-sm md:text-md"
        >
          View all
        </button>
      </div>

      <div className="flex flex-col rounded-3xl border bg-white">
        {isLoading ? (
          <p className="p-6 text-sm text-gray-500">
            Loading recent documents...
          </p>
        ) : isError ? (
          <p className="p-6 text-sm text-red-500">
            Could not load recent documents.
          </p>
        ) : notes.length === 0 ? (
          <p className="p-6 text-sm text-gray-500">
            No documents yet. Create your first note to see it here.
          </p>
        ) : (
          notes.map((note, index) => (
            <button
              type="button"
              key={note.id}
              onClick={() => onOpenNote(note.id)}
              className={`flex w-full flex-row items-start justify-between p-4 md:p-6 text-left cursor-pointer hover:bg-primary/10 transition-colors ${index !== notes.length - 1 ? "border-b" : ""
                }`}
            >
              <div className="flex flex-row gap-3 md:gap-4 min-w-0">
                <div className="shrink-0 p-3 md:p-4 bg-secondary/20 text-secondary rounded-lg">
                  <GrDocumentText size={24} />
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-sm md:text-base lg:text-lg truncate">
                    {note.title || "Untitled note"}
                  </span>

                  <p className="text-gray-500 font-extralight text-xs md:text-sm">
                    Edited {formatEditedAt(note.updated_at)}
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-gray-400 text-xs ml-2">
                Open
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

const SharedWithMe = () => {
  return (
    <div className="flex flex-col gap-4 col-span-1 md:col-span-2">
      <div className="flex flex-row justify-between px-1 items-center">
        <h1 className="text-lg md:text-2xl text-gray-800">Shared With Me</h1>
        <button className="font-semibold font-lexend text-secondary cursor-pointer text-sm md:text-md">Manage</button>
      </div>
      <div className="rounded-4xl bg-white flex flex-col p-6 gap-4 border">
        {sharedWithMeData.map((share) => (
          <div key={share.id} className="gap-4 flex p-1 rounded-xl hover:bg-primary/10 flex-row items-center">
            <CgProfile size={30} />
            <div>
              <span className="font-bold text-sm md:text-base">{share.title}</span>
              <p className="font-extralight text-xs md:text-sm">{share.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
const Card = ({
  color,
  text,
  title,
  image,
  icon,
  textColor,
  onClick,
  disabled = false,
  buttonText,
}: {
  color: string;
  text: string;
  title: string;
  image: string;
  icon: React.ReactNode;
  textColor: string;
  onClick?: () => void;
  disabled?: boolean;
  buttonText?: string;
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative flex h-44 min-w-44 flex-col justify-start rounded-4xl px-6 py-4 transition-all duration-200 ${onClick ? "cursor-pointer hover:scale-105" : "cursor-default"
        } disabled:cursor-not-allowed disabled:opacity-60 ${color}`}
    >
      <div className="mt-2">{icon}</div>

      <span className="flex w-full justify-start font-lexend text-lg md:text-2xl">
        {buttonText ?? title}
      </span>

      <p className={`${textColor} flex flex-row justify-start text-sm`}>
        {text}
      </p>

      <div className="mt-auto flex w-full justify-end">
        <Image
          className="absolute bottom-0 right-0"
          src={image}
          alt=""
          width={80}
          height={80}
        />
      </div>
    </button>
  );
};