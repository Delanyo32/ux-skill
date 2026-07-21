import { useState, useEffect } from "react";
import { useParams, useNavigate, useBlocker } from "react-router-dom";
import { toast } from "../ui/toast";
import { Badge } from "../ui/Badge";
import { Confirm } from "../ui/Confirm";
import { api, Task } from "../api";

export function TaskDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);

  const dirty = !!task && title !== task.title;
  const invalid = title.trim() === "";

  // ponytail: useBlocker is react-router's own (data router, v6.7+ — this app
  // already uses createBrowserRouter). beforeunload only catches tab-close, not
  // in-app navigation, so it wouldn't cover the actual gap.
  const blocker = useBlocker(dirty && !saving);

  function load() {
    setError(null);
    setTask(null);
    api
      .getTask(id!)
      .then((t) => {
        setTask(t);
        setTitle(t.title);
      })
      .catch(setError);
  }

  useEffect(load, [id]);

  async function save() {
    setTouched(true);
    if (invalid) return;
    setSaving(true);
    try {
      await api.updateTask(id!, { title });
      toast.success("Saved");
      // `saving` deliberately stays true through nav: it keeps the blocker
      // disarmed until this page unmounts, instead of re-arming mid-navigate.
      nav("/tasks");
    } catch {
      toast.error("Couldn't save. Your edits are still here — try again.");
      setSaving(false);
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
  if (!task) return <p>Loading…</p>;

  return (
    <div className="detail">
      <input
        value={title}
        aria-label="Task title"
        onChange={(e) => setTitle(e.target.value)}
        onBlur={() => setTouched(true)}
        aria-invalid={touched && invalid}
        aria-describedby={touched && invalid ? "title-error" : undefined}
      />
      {touched && invalid && (
        <p id="title-error" role="alert">
          Title is required.
        </p>
      )}
      <p>
        Status: <Badge status={task.status} />
      </p>
      <p>Created: {task.createdAt}</p>
      <button onClick={save} disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </button>
      <Confirm
        open={blocker.state === "blocked"}
        title="Discard unsaved changes?"
        body="Your edits to this task haven't been saved. Leaving will discard them."
        confirmLabel="Discard"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </div>
  );
}
