import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export default function Modal({
  children,
  onClose,
  size = "md",
  labelledBy,
  className = "",
}) {
  const modalRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleKeyDown);
    const timer = window.setTimeout(() => {
      const preferred = modalRef.current?.querySelector("[data-autofocus]");
      const fallback = modalRef.current?.querySelector(
        "input, select, textarea, button",
      );
      (preferred || fallback)?.focus({ preventScroll: true });
    }, 30);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.clearTimeout(timer);
    };
  }, [onClose]);

  return (
    <div
      className="modal-layer"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        ref={modalRef}
        className={`app-modal app-modal-${size} ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
      >
        <button
          type="button"
          className="modal-close-button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={17} />
        </button>
        {children}
      </div>
    </div>
  );
}
