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
      className={`fixed right-4 top-4 z-50 flex w-[calc(100%-2rem)] max-w-sm items-start justify-between gap-4 rounded-lg border p-4 shadow-lg sm:right-6 sm:top-6 ${
        isSuccess
          ? "border-green-200 bg-green-50 text-green-900"
          : "border-red-200 bg-red-50 text-red-900"
      }`}
      role={isSuccess ? "status" : "alert"}
    >
      <p>{message}</p>
      <button
        aria-label="Dismiss notification"
        className="shrink-0 rounded px-1 font-semibold hover:bg-black/5"
        onClick={onDismiss}
        type="button"
      >
        ×
      </button>
    </div>
  );
}

export default Toast;
