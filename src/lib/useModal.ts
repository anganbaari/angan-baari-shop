"use client";

import { useEffect } from "react";

/** Shared behaviour for the small popups (quantity keypad, confirm): the
 * page behind doesn't scroll while one is open, and Escape closes it. */
export function useModal(onClose: () => void) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // onClose is read through the latest render's closure on each keypress
    // only for Escape; re-subscribing on every identity change is harmless.
  }, [onClose]);
}
