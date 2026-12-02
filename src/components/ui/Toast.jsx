import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useTask } from "../../hooks/useTask";

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

export default function Toast() {
  const { toast, dismissToast } = useTask();
  if (!toast) return null;
  const Icon = ICONS[toast.tone] || Info;

  return (
    <div className={`app-toast toast-${toast.tone}`} role="status" aria-live="polite">
      <span className="toast-icon">
        <Icon size={17} />
      </span>
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={dismissToast}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}
