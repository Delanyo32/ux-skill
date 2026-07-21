export type Task = {
  id: string;
  title: string;
  status: "todo" | "doing" | "done" | "blocked";
  dueDate: string;
  createdAt: string;
};

// Stub — a real backend would live here.
export const api = {
  getTasks: (): Promise<Task[]> => Promise.resolve([]),
  getTask: (_id: string): Promise<Task> => Promise.reject(new Error("stub")),
  createTask: (_patch: Pick<Task, "title">): Promise<Task> => Promise.reject(new Error("stub")),
  deleteTask: (_id: string): Promise<void> => Promise.resolve(),
  updateTask: (_id: string, _patch: Partial<Task>): Promise<void> => Promise.resolve(),
};
