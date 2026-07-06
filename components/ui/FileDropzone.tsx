"use client";

import { Upload, FileText, Loader2 } from "lucide-react";
import { Button } from "./Button";

// design-system.md §9.6. Scaffolded for the onboarding wizard shell only — NOT wired into a
// submission flow this pass. There is no backend endpoint for a trader to submit KYC documents
// (see KNOWN_GAPS.md, screen 6). This component exists so the wizard's visual shell is complete
// and ready the moment that endpoint exists.

export type UploadStatus = "idle" | "uploading" | "done";

export interface FileDropzoneProps {
  title: string;
  hint: string;
  status: UploadStatus;
  fileName?: string;
  onSelect: () => void;
  onReplace?: () => void;
}

export function FileDropzone({ title, hint, status, fileName, onSelect, onReplace }: FileDropzoneProps) {
  if (status === "done") {
    return (
      <div className="flex items-center gap-3 p-3 rounded-md border border-line bg-bg-elev">
        <FileText className="size-5 text-fg-muted flex-shrink-0" strokeWidth={1.8} />
        <div className="min-w-0 flex-1">
          <p className="text-sm truncate">{fileName ?? title}</p>
          <p className="text-xs text-fg-muted">Uploaded</p>
        </div>
        {onReplace && (
          <Button variant="ghost" size="sm" onClick={onReplace}>
            Replace
          </Button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={status === "uploading"}
      className="flex flex-col items-center justify-center gap-3 w-full
        border-2 border-dashed border-line-strong rounded-lg
        bg-bg-muted hover:bg-bg-deep py-10 px-6 transition-colors disabled:cursor-wait"
    >
      {status === "uploading" ? (
        <Loader2 className="size-6 text-accent animate-spin" strokeWidth={1.8} />
      ) : (
        <Upload className="size-6 text-fg-muted" strokeWidth={1.8} />
      )}
      <div className="text-center">
        <p className="font-medium">{status === "uploading" ? "Uploading…" : title}</p>
        <p className="text-xs text-fg-muted mt-1">{hint}</p>
      </div>
    </button>
  );
}

