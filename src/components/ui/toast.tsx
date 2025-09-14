"use client";
import * as React from "react";

type Toast = { id: string; title?: string; message: string };

type ToastContextValue = {
  show: (message: string, title?: string) => void;
};

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const show = React.useCallback((message: string, title?: string) => {
    const id = crypto?.randomUUID ? crypto.randomUUID() : String(Date.now());
    setToasts((prev) => [...prev, { id, title, message }]);
    // auto-dismiss after 2s
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2000);
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-4 right-4 space-y-2 z-50 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto rounded-lg shadow-lg border bg-white/90 dark:bg-black/80 backdrop-blur px-4 py-3 text-sm"
          >
            {t.title && <div className="font-medium mb-0.5">{t.title}</div>}
            <div>{t.message}</div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}


