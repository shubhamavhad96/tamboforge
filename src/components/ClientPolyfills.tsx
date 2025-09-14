"use client";
import { useEffect } from "react";

function generateUuidV4(): string {
  // Prefer crypto.getRandomValues if available for better randomness
  try {
    const bytes = new Uint8Array(16);
    if (typeof globalThis !== "undefined" && globalThis.crypto && typeof globalThis.crypto.getRandomValues === "function") {
      globalThis.crypto.getRandomValues(bytes);
      // Per RFC 4122
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const toHex = (n: number) => n.toString(16).padStart(2, "0");
      const b = Array.from(bytes, toHex).join("");
      return `${b.slice(0,8)}-${b.slice(8,12)}-${b.slice(12,16)}-${b.slice(16,20)}-${b.slice(20)}`;
    }
  } catch {}

  // Fallback using Math.random (lower quality but avoids crashes)
  const s: string[] = [];
  const hex = "0123456789abcdef";
  for (let i = 0; i < 36; i++) s[i] = hex[Math.floor(Math.random() * 16)];
  s[14] = "4"; // version 4
  // variant 10xx
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  s[19] = hex[(parseInt(s[19]!, 16) & 0x3) | 0x8];
  s[8] = s[13] = s[18] = s[23] = "-";
  return s.join("");
}

export default function ClientPolyfills() {
  useEffect(() => {
    try {
      const g = globalThis as Record<string, unknown>;
      if (!g.crypto) {
        g.crypto = {};
      }
      const crypto = g.crypto as Record<string, unknown>;
      if (typeof crypto.randomUUID !== "function") {
        crypto.randomUUID = generateUuidV4;
      }
    } catch {
      // noop; best-effort
    }
  }, []);
  return null;
}


