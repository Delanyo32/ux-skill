import { useState } from "react";
import { useNavigate, useBlocker } from "react-router-dom";
import { toast } from "../ui/toast";
import { Confirm } from "../ui/Confirm";
import { api } from "../api";

export function NewTask() {
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [touched, setTouched] = useState(false);
  const invalid = title.trim() === "";

  // Same guard as TaskDetail — a typed-but-uncreated task is unsaved work too.
  // Covers Cancel and the nav links alike; both route through the router.
  const blocker = useBlocker(!invalid && !saving);

  async function create() {
    setTouched(true);
    if (invalid) return;
    setSaving(true);
    try {
      const task = await api.createTask({ title });
      toast.success("Task created");
      // `saving` deliberately stays true through nav: it keeps the blocker
      // disarmed until this page unmounts, instead of re-arming mid-navigate.
      nav(`/tasks/${task.id}`);
    } catch {
      toast.error("Couldn't create the task. Your title is still here — try again.");
      setSaving(false);
    }
  }

  return (
    <div className="detail">
      <input
        value={title}
        aria-label="Task title"
        placeholder="What needs doing?"
        autoFocus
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
      <button onClick={create} disabled={saving}>
        {saving ? "Creating…" : "Create task"}
      </button>
      <button onClick={() => nav("/tasks")} disabled={saving}>
        Cancel
      </button>
      <Confirm
        open={blocker.state === "blocked"}
        title="Discard this task?"
        body="You've started a task but haven't created it yet. Leaving will discard it."
        confirmLabel="Discard"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </div>
  );
}
