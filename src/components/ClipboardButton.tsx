"use client";
import * as React from "react";

type Props = {
  text?: string;
  label?: string;
  copiedLabel?: string;
  resetMs?: number;
};

export default function ClipboardButton({ text = "", label = "Copy", copiedLabel = "Copied", resetMs = 20000 }: Props) {
  const [copied, setCopied] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => { if (timeoutRef.current) window.clearTimeout(timeoutRef.current); };
  }, []);

  async function copy() {
    // Try modern Clipboard API first
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text ?? "");
        setCopied(true);
        if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
        timeoutRef.current = window.setTimeout(() => setCopied(false), resetMs);
        return;
      }
    } catch (err) {
      // fall through to legacy below
      console.warn("navigator.clipboard.writeText failed, attempting fallback.", err);
    }

    // Fallback for older browsers or when Clipboard API is unavailable (non-secure contexts, etc.)
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text ?? "";
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => setCopied(false), resetMs);
    } catch (err) {
      console.error("Copy failed", err);
    }
  }
  return (
    <button
      onClick={copy}
      className={`px-3 py-2 border rounded ${copied ? "opacity-60 cursor-not-allowed" : ""}`}
      disabled={copied}
      aria-live="polite"
    >
      {copied ? copiedLabel : label}
    </button>
  );
}
