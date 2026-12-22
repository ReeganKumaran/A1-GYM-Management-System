"use client";

import { useEffect, useId, useRef } from "react";

export const inputClasses =
  "w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:opacity-60 disabled:cursor-not-allowed aria-[invalid=true]:border-red-500 transition-colors";
export const labelClasses = "block text-sm font-medium text-gray-300 mb-1.5";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950 disabled:opacity-50 disabled:cursor-not-allowed";
export const primaryButton = `${buttonBase} px-4 py-2.5 bg-orange-500 text-gray-950 hover:bg-orange-400 focus-visible:ring-orange-400`;
export const secondaryButton = `${buttonBase} px-4 py-2.5 bg-gray-800 text-gray-200 hover:bg-gray-700 focus-visible:ring-gray-400`;
export const dangerButton = `${buttonBase} px-4 py-2.5 bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-400`;

const smallButton = `${buttonBase} px-3 py-1.5 text-xs`;
export const editButton = `${smallButton} bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 focus-visible:ring-blue-400`;
export const deleteButton = `${smallButton} bg-red-500/15 text-red-300 hover:bg-red-500/25 focus-visible:ring-red-400`;
export const successButton = `${smallButton} bg-green-500/15 text-green-300 hover:bg-green-500/25 focus-visible:ring-green-400`;

export function Spinner({ className = "w-4 h-4 border-2" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block ${className} border-current border-t-transparent rounded-full animate-spin`}
    />
  );
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">{title}</h1>
        {description && <p className="text-gray-400 mt-1">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-4 h-96 text-orange-500">
      <Spinner className="w-10 h-10 border-4" />
      <span className="text-sm text-gray-400">{label}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div role="alert" className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 max-w-md text-center">
        <p className="text-red-400 font-semibold text-lg mb-2">Something went wrong</p>
        <p className="text-gray-300">{message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className={`${primaryButton} mt-5`}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="text-center py-14 px-4 rounded-xl border border-dashed border-gray-800">
      <p className="text-4xl mb-3" aria-hidden="true">
        {icon}
      </p>
      <p className="text-gray-300 font-medium">{title}</p>
      {description && <p className="text-gray-400 text-sm mt-1">{description}</p>}
    </div>
  );
}

export function Alert({
  tone,
  children,
  onDismiss,
}: {
  tone: "error" | "success";
  children: React.ReactNode;
  onDismiss?: () => void;
}) {
  const tones = {
    error: "bg-red-500/10 border-red-500/30 text-red-300",
    success: "bg-green-500/10 border-green-500/30 text-green-300",
  };
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start justify-between gap-4 border px-4 py-3 rounded-lg text-sm ${tones[tone]}`}
    >
      <div>{children}</div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label="Dismiss message" className="hover:text-white">
          ✕
        </button>
      )}
    </div>
  );
}

const badgeTones: Record<string, string> = {
  active: "bg-green-500/15 text-green-400",
  paid: "bg-green-500/15 text-green-400",
  pending: "bg-yellow-500/15 text-yellow-400",
  overdue: "bg-red-500/15 text-red-400",
  expired: "bg-red-500/15 text-red-400",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${
        badgeTones[status] || "bg-gray-500/15 text-gray-300"
      }`}
    >
      {status}
    </span>
  );
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/** Accessible dialog: traps focus, closes on Escape and restores focus on close. */
export function Modal({
  title,
  onClose,
  children,
  size = "md",
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: "md" | "lg";
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;

      const items = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;

      if (e.shiftKey && (current === first || current === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`bg-gray-900 border border-gray-800 rounded-xl p-6 w-full max-h-[90vh] overflow-y-auto focus:outline-none ${
          size === "lg" ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h2 id={titleId} className="text-xl font-bold text-white">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-gray-400 hover:text-white transition-colors text-lg leading-none p-1"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  busy,
  error,
  onConfirm,
  onClose,
}: {
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  busy: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-gray-300 mb-6">{message}</p>
      {error && (
        <div className="mb-6">
          <Alert tone="error">{error}</Alert>
        </div>
      )}
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} disabled={busy} className={secondaryButton}>
          Cancel
        </button>
        <button type="button" onClick={onConfirm} disabled={busy} className={dangerButton}>
          {busy && <Spinner />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

/** Row of toggle buttons used to filter a list, with an optional count each. */
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            value === option.value
              ? "bg-orange-500 text-gray-950"
              : "bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700"
          }`}
        >
          {option.label}
          {option.count !== undefined && <span className="ml-2 text-xs">({option.count})</span>}
        </button>
      ))}
    </div>
  );
}
