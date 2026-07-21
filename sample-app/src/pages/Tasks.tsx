import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { toast } from "../ui/toast";
import { Badge } from "../ui/Badge";
import { Confirm } from "../ui/Confirm";
import { relativeDate, isOverdue } from "../ui/date";
import { api, Task } from "../api";

const FILTERS = ["all", "open", "done"] as const;
type Filter = (typeof FILTERS)[number];

export function Tasks() {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const nav = useNavigate();

  // Filter lives in the URL: survives navigate-away-and-back, and is shareable.
  const [params, setParams] = useSearchParams();
  const filter: Filter = FILTERS.find((f) => f === params.get("filter")) ?? "all";

  function load() {
    setError(null);
    setTasks(null);
    api.getTasks().then(setTasks).catch(setError);
  }

  useEffect(load, []);

  async function remove(task: Task) {
    setPendingDelete(null);
    setDeletingId(task.id);
    try {
      await api.deleteTask(task.id);
      setTasks((ts) => ts!.filter((t) => t.id !== task.id));
      toast.success("Task deleted");
    } catch {
      toast.error(`Couldn't delete "${task.title}" — it's still in your list. Try again.`);
    } finally {
      setDeletingId(null);
    }
  }

  if (error) {
    return (
      <div>
        <p>Something went wrong.</p>
        <button onClick={load}>Retry</button>
      </div>
    );
  }
  if (!tasks) return <p>Loading…</p>;
  if (tasks.length === 0) {
    return (
      <div>
        <p>No tasks yet.</p>
        <button onClick={() => nav("/tasks/new")}>Add your first task</button>
      </div>
    );
  }

  const rows = tasks.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.status === "done" : t.status !== "done"
  );

  return (
    <div className="panel">
      <header>
        <select
          value={filter}
          aria-label="Filter tasks"
          onChange={(e) => setParams({ filter: e.target.value })}
        >
          <option value="all">All</option>
          <option value="open">Open</option>
          <option value="done">Done</option>
        </select>
        <button className="primary" onClick={() => nav("/tasks/new")}>
          Add task
        </button>
        {/* ponytail: native <details> — a keyboard-reachable disclosure with no JS
            and no menu lib. Swap for a real menubutton if it outgrows one item. */}
        <details className="overflow">
          <summary aria-label="More actions">⋯</summary>
          <button onClick={() => exportCsv(rows)}>Export CSV</button>
        </details>
      </header>
      <table>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              {/* a real link, not a row onClick: keyboard-reachable, open-in-new-tab works */}
              <td>
                <Link to={`/tasks/${t.id}`}>{t.title}</Link>
              </td>
              <td>
                <Badge status={t.status} />
              </td>
              <td style={{ color: isOverdue(t.dueDate) ? "#dc2626" : undefined }}>
                {relativeDate(t.dueDate)}
              </td>
              <td>
                <button onClick={() => setPendingDelete(t)} disabled={deletingId === t.id}>
                  {deletingId === t.id ? "Deleting…" : "Delete"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Confirm
        open={!!pendingDelete}
        title="Delete task?"
        body={`"${pendingDelete?.title}" will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete"
        onConfirm={() => remove(pendingDelete!)}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

function exportCsv(tasks: Task[]) {
  const csv = tasks.map((t) => `${t.title},${t.status}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tasks.csv";
  a.click();
  URL.revokeObjectURL(url);
  toast.success(`Exported ${tasks.length} tasks`);
}
