"use client";

import { useGetShareLinks, useRevokeShareLink, useShareNote } from "@/hooks/useNote";
import { useState } from "react";

interface ShareDialogProps {
  noteId: string;
  isOpen: boolean;
  onClose: () => void;
}

const ShareDialog = ({ isOpen, onClose, noteId }: ShareDialogProps) => {

  const shareMutation = useShareNote();
  const [shareUrl, setShareUrl] = useState("");
  const { data: shareData, isLoading: isLoadingShares, error: shareError } = useGetShareLinks(noteId, isOpen)
  const revokeMutation = useRevokeShareLink();



  const handleCreateLink = async () => {
    try {
      const response = await shareMutation.mutateAsync(String(noteId));

      const url = `${window.location.origin}/shared/${response.token}`;
      setShareUrl(url);
      console.log(response.token);
    } catch (error) {
      console.error("Failed to create share link:", error)
    };

  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            Share document
          </h2>

          <button
            onClick={onClose}
            className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <p className="mb-4 text-sm text-gray-600">
          Anyone with the link can view this document.
        </p>

        {/* General access */}
        <div className="rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              General access
            </span>

            <span className="text-sm text-gray-500">
              Viewer
            </span>
          </div>

          <button
            type="button"
            onClick={handleCreateLink}
            disabled={shareMutation.isPending}
            className="mt-4 w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {shareMutation.isPending ? "Creating link..." : "Create link"}
          </button>
        </div>

        {/* Generated link */}
        {shareUrl && (
          <div className="mt-4 rounded-lg border border-gray-200 p-4">
            <p className="mb-2 text-sm font-medium">
              Your share link
            </p>

            <div className="flex items-center gap-2">
              <input
                readOnly
                value={shareUrl}
                className="min-w-0 flex-1 rounded-md border border-gray-200 px-2 py-2 text-xs"
              />

              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(shareUrl)}
                className="rounded-md bg-primary px-3 py-2 text-sm text-white"
              >
                Copy
              </button>
            </div>
          </div>
        )}

        {/* Manage access */}
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold">
            Manage access
          </h3>

          {isLoadingShares && (
            <p className="text-sm text-gray-500">
              Loading share links...
            </p>
          )}

          {shareError && (
            <p className="text-sm text-red-500">
              Failed to load share links.
            </p>
          )}

          {!isLoadingShares && shareData?.shares.length === 0 && (
            <p className="text-sm text-gray-500">
              No existing share links.
            </p>
          )}

          <div className="space-y-2">
            {shareData?.shares.map((share) => (
              <div
                key={share.id}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    Anyone with the link
                  </p>

                  <div className="mt-1">
                    <p
                      className={`text-xs ${share.is_active ? "text-green-600" : "text-gray-500"
                        }`}
                    >
                      {share.is_active ? "Active" : "Revoked or expired"}
                    </p>

                    <p className="text-xs text-gray-500">
                      Created on {new Date(share.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">
                    {share.permission}
                  </span>

                  {share.is_active && (
                    <button
                      type="button"
                      disabled={revokeMutation.isPending}
                      onClick={() =>
                        revokeMutation.mutate({
                          noteId,
                          shareId: String(share.id),
                        })
                      }
                      className="text-xs font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default ShareDialog;