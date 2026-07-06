"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";

// design-system.md §13.2, adapted per plan §1: the actual prototype shows the toast stack
// bottom-CENTER (`left:50%, bottom:28px`), not bottom-end as the doc's generic spec says —
// prototype ground truth wins here. Auto-dismiss ~3.6s, matching the prototype's timing.

type ToastTone = "info" | "success" | "danger" | "warn" | "accent";

interface Toast {
  id: number;
  text: string;
  tone: ToastTone;
}

interface ToastContextValue {
  notify: (text: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toneDot: Record<ToastTone, string> = {
  info: "var(--info)",
  success: "var(--success)",
  danger: "var(--danger)",
  warn: "var(--warn)",
  accent: "var(--accent)",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((text: string, tone: ToastTone = "info") => {
    const id = ++seq.current;
    setToast({ id, text, tone });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      {toast && (
        <div
          className="fixed left-1/2 bottom-7 -translate-x-1/2 z-[400] flex items-center gap-3
            px-5 py-3 rounded-pill bg-[#1f2326] border border-[#34383c] shadow-lg"
          role="status"
        >
          <span
            className="size-2 rounded-full flex-shrink-0"
            style={{
              background: toneDot[toast.tone],
              boxShadow: `0 0 0 4px color-mix(in srgb, ${toneDot[toast.tone]} 26%, transparent)`,
            }}
          />
          <span className="text-[13.5px] text-white font-medium whitespace-nowrap">{toast.text}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
