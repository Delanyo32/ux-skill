import { Task } from "../api";

// ponytail: inline styles — this app has no stylesheet. Move to classes when it grows one.
const COLOR: Record<Task["status"], string> = {
  todo: "#64748b",
  doing: "#2563eb",
  done: "#16a34a",
  blocked: "#dc2626", // the state that should prompt action
};

export function Badge({ status }: { status: Task["status"] }) {
  return (
    <span
      style={{
        background: COLOR[status],
        color: "#fff",
        borderRadius: 4,
        padding: "2px 8px",
        fontSize: 12,
      }}
    >
      {status}
    </span>
  );
}
