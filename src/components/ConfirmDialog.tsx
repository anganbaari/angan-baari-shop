"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import "@/styles/popups.css";
import { useModal } from "@/lib/useModal";

const IGNORE_TAPS_MS = 300;

/** Plain two-button confirm. Taps in the first 300 ms are ignored so the tap
 * that opened it (or a double-tap) can't confirm by accident. */
export default function ConfirmDialog({
  message,
  confirmLabel,
  cancelLabel,
  busy,
  onConfirm,
  onCancel,
}: {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  useModal(onCancel);

  const ready = () => Date.now() - openedAt.current >= IGNORE_TAPS_MS;

  return createPortal(
    <div
      className="pop-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && ready()) onCancel();
      }}
    >
      <div className="pop-dialog pop-confirm" role="alertdialog" aria-modal="true" aria-label={message}>
        <p className="pop-confirm-text">{message}</p>
        <div className="pop-confirm-actions">
          <button
            type="button"
            className="pop-btn pop-btn-secondary"
            onClick={() => {
              if (ready()) onCancel();
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className="pop-btn pop-btn-danger"
            disabled={busy}
            onClick={() => {
              if (ready()) onConfirm();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
