interface ToastProps {
  message: string;
  tone: "success" | "error";
  onDismiss: () => void;
}

function Toast({ message, tone, onDismiss }: ToastProps) {
  const isSuccess = tone === "success";

  return (
    <div
      aria-atomic="true"
      aria-live={isSuccess ? "polite" : "assertive"}
      className={`fixed right-4 top-20 z-50 flex w-[calc(100%-2rem)] max-w-sm items-start justify-between gap-4 rounded-2xl border p-4 shadow-2xl backdrop-blur sm:right-6 sm:top-24 ${
        isSuccess
          ? "border-emerald-200 bg-emerald-50/95 text-emerald-950 shadow-emerald-950/10"
          : "border-rose-200 bg-rose-50/95 text-rose-950 shadow-rose-950/10"
      }`}
      role={isSuccess ? "status" : "alert"}
    >
      <p>{message}</p>
      <button
        aria-label="Dismiss notification"
        className="shrink-0 rounded-lg px-2 py-1 font-bold transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        onClick={onDismiss}
        type="button"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;
