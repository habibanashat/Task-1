import { MEMBER_MAP } from "../../utils/taskUtils";

export default function Avatar({ member, size = 28, showRing = false, className = "" }) {
  const resolved =
    typeof member === "string" ? MEMBER_MAP[member] : member || MEMBER_MAP.alex;

  return (
    <span
      className={`user-avatar ${showRing ? "has-ring" : ""} ${className}`}
      style={{
        width: size,
        height: size,
        background: resolved.bg,
        color: resolved.color,
        fontSize: Math.max(9, Math.round(size * 0.34)),
      }}
      title={`${resolved.name}${resolved.role ? ` · ${resolved.role}` : ""}`}
      aria-label={resolved.name}
      role="img"
    >
      {resolved.initials}
    </span>
  );
}
