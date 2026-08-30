"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { ToastMessage } from "@/types/analyzer";

interface ToastContextValue {
  showToast: (kind: ToastMessage["kind"], text: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let idCounter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((kind: ToastMessage["kind"], text: string) => {
    idCounter++;
    const id = `toast-${idCounter}`;
    setToasts((prev) => [...prev, { id, kind, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(90vw,340px)] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto rounded-md border px-4 py-3 text-sm shadow-lg backdrop-blur-sm ${
              toast.kind === "success"
                ? "border-signal-cyan/40 bg-base-850/95 text-ink-100"
                : toast.kind === "error"
                ? "border-signal-red/40 bg-base-850/95 text-ink-100"
                : "border-base-700 bg-base-850/95 text-ink-100"
            }`}
          >
            <span
              className={`mr-2 inline-block h-1.5 w-1.5 rounded-full align-middle ${
                toast.kind === "success"
                  ? "bg-signal-cyan"
                  : toast.kind === "error"
                  ? "bg-signal-red"
                  : "bg-signal-amber"
              }`}
            />
            {toast.text}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
