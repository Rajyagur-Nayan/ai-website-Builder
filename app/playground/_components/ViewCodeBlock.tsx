"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import SyntaxHighlighter from "react-syntax-highlighter";
import { vs2015 } from "react-syntax-highlighter/dist/cjs/styles/hljs";
import { Copy, X } from "lucide-react";

type Props = {
  children: React.ReactNode; // trigger element (button)
  code?: string | null;
  filename?: string; // kept for API compatibility but not used
  language?: string;
};

export default function ViewCodeBlock({
  children,
  code = "",
  language = "html",
}: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const firstFocusRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusRef = useRef<HTMLButtonElement | null>(null);

  // open & remember trigger
  const handleOpen = useCallback((e?: React.MouseEvent) => {
    if (e) {
      triggerRef.current = e.currentTarget as HTMLElement;
    }
    setOpen(true);
  }, []);

  // close and restore focus
  const handleClose = useCallback(() => {
    setOpen(false);
    setTimeout(() => {
      try {
        triggerRef.current?.focus?.();
      } catch {
        /* ignore */
      }
    }, 0);
  }, []);

  // ESC to close + basic Tab focus trap
  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        handleClose();
      }
      if (ev.key === "Tab") {
        const first = firstFocusRef.current;
        const last = lastFocusRef.current;
        if (!first || !last) return;
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, handleClose]);

  // focus close button when opened
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      const closeBtn =
        modalRef.current?.querySelector<HTMLElement>("[data-first-focus]");
      if (closeBtn) closeBtn.focus();
      else modalRef.current?.focus();
    }, 50);
    return () => clearTimeout(t);
  }, [open]);

  // copy to clipboard with small UI feedback
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: select & prompt user to copy manually
      try {
        const range = document.createRange();
        const pre = modalRef.current?.querySelector("pre");
        if (pre) {
          range.selectNodeContents(pre);
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
        // still notify user
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // ignore
      }
    }
  };

  const portalRoot = (typeof document !== "undefined" && document.body) || null;
  if (!portalRoot) {
    // SSR: render trigger only
    return (
      <span
        onClick={(e) => handleOpen(e as any)}
        role="button"
        tabIndex={0}
        onKeyDown={(ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            handleOpen();
          }
        }}
      >
        {children}
      </span>
    );
  }

  return (
    <>
      {/* Trigger (cloned behavior) */}
      <span
        onClick={(e) => handleOpen(e as any)}
        role="button"
        tabIndex={0}
        onKeyDown={(ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            handleOpen();
          }
        }}
      >
        {children}
      </span>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
            aria-modal="true"
            role="dialog"
            aria-label="Source code"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

            {/* Modal card */}
            <div
              ref={modalRef}
              className="relative z-10 w-full max-w-3xl bg-white dark:bg-slate-800 rounded-xl shadow-2xl ring-1 ring-black/10 overflow-hidden"
              style={{ animation: "modal-in 160ms ease" }}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-3 px-5 py-3 border-b dark:border-slate-700 bg-white dark:bg-slate-800">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-500">
                    Source Code
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Formatted view (read-only)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <button
                      onClick={copyCode}
                      className="inline-flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-slate-100 dark:hover:bg-slate-700"
                      title="Copy code"
                      aria-label="Copy code"
                      data-first-focus
                      ref={firstFocusRef}
                    >
                      <Copy className="w-4 h-4" />
                      <span className="hidden sm:inline">Copy</span>
                    </button>
                    {/* Copied indicator */}
                    {copied && (
                      <div className="absolute -top-8 right-0 px-2 py-1 text-xs rounded bg-black text-white">
                        Copied!
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleClose}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700"
                    aria-label="Close dialog"
                    title="Close"
                    ref={lastFocusRef}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Body: formatted code only */}
              <div className="p-4 bg-slate-50 dark:bg-slate-900 overflow-auto max-h-[70vh]">
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                  Lines: {code ? code.split("\n").length : 0}
                </div>

                <div className="rounded-md overflow-auto border dark:border-slate-700">
                  <pre className="m-0">
                    <SyntaxHighlighter
                      language={language}
                      style={vs2015 as any}
                      showLineNumbers
                      wrapLongLines
                      customStyle={{
                        background: "transparent",
                        padding: "1rem",
                        margin: 0,
                        fontSize: 13,
                      }}
                    >
                      {code ?? "// no code provided"}
                    </SyntaxHighlighter>
                  </pre>
                </div>
              </div>
            </div>
          </div>,
          portalRoot
        )}
    </>
  );
}
