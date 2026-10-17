"use client";

import { useEffect, useState } from "react";
import { MenuIcon, Plus, X } from "lucide-react";
import { usePathname } from "next/navigation";

import { useIsMobile } from "@/hooks/use-mobile";
import { useCreateNoteAndNavigate } from "@/hooks/useNote";

import Header from "../ui/Sidebar/Header";
import Menu from "../ui/Sidebar/Menu";
import Footer from "../ui/Sidebar/Footer";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../ui/tooltip";

interface AppSidebarProps {
  onLogout: () => void;
}

const AppSidebar = ({ onLogout }: AppSidebarProps) => {
  const isMobile = useIsMobile();

  const [sidebar, setSidebar] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pathname = usePathname();

  const { handleCreateNote, isCreating } =
    useCreateNoteAndNavigate();

  const isEditor =
    pathname.startsWith("/documents/") &&
    pathname !== "/documents";

  useEffect(() => {
    if (isMobile) {
      setSidebar(true);
    } else {
      setSidebar(!isEditor);
    }
  }, [isEditor, isMobile]);

  const SidebarContent = (
    <>
      {isMobile && (
        <div className="flex justify-end p-2">
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-full p-2 hover:bg-muted"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>
      )}

      <Header sidebar={sidebar} />

      <Menu sidebar={sidebar} setSidebar={setSidebar} />

      <div
        className={`mt-auto mb-4 ${sidebar ? "mx-4" : "mx-1"
          }`}
      >
        {sidebar ? (
          <button
            type="button"
            onClick={handleCreateNote}
            disabled={isCreating}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-secondary py-3 font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus size={20} />

            <span className="text-sm lg:text-base">
              {isCreating ? "Creating..." : "New Document"}
            </span>
          </button>
        ) : (
          <Tooltip>
            <TooltipTrigger
              onClick={handleCreateNote}
              disabled={isCreating}
              aria-label="Create new document"
              className="flex w-full cursor-pointer items-center justify-center rounded-xl bg-secondary px-2 py-3 text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus size={20} />
            </TooltipTrigger>

            <TooltipContent side="right">
              {isCreating ? "Creating..." : "New Document"}
            </TooltipContent>
          </Tooltip>
        )}
      </div>

      <Footer onLogout={onLogout} sidebar={sidebar} />
    </>
  );

  // ---------------- Desktop ----------------

  if (!isMobile) {
    return (
      <aside
        className={`flex h-dvh flex-col border-r bg-primary/3 transition-all duration-300 ${sidebar ? "w-56 lg:w-72" : "w-16"
          }`}
      >
        {SidebarContent}
      </aside>
    );
  }

  // ---------------- Mobile ----------------

  return (
    <>
      {!mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sidebar"
          className="fixed left-4 top-4 z-[1000] rounded-md px-2 pt-2 hover:bg-accent"
        >
          <MenuIcon />
        </button>
      )}

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />

          <aside className="fixed left-0 top-0 z-50 flex h-screen w-60 flex-col border-r bg-white shadow-xl lg:w-72">
            {SidebarContent}
          </aside>
        </>
      )}
    </>
  );
};

export default AppSidebar;