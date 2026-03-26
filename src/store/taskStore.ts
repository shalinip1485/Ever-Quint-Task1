import { create } from "zustand";
import type { Task, TaskFormData, TaskStatus } from "@/types/task";
import { loadTasks, saveTasks } from "@/lib/storage";

interface TaskStore {
  tasks: Task[];
  migrated: boolean;
  initialized: boolean;
  init: () => void;
  addTask: (data: TaskFormData) => Task;
  updateTask: (id: string, data: Partial<TaskFormData>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  dismissMigration: () => void;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  migrated: false,
  initialized: false,

  init: () => {
    if (get().initialized) return;
    const { tasks, migrated } = loadTasks();
    set({ tasks, migrated, initialized: true });
  },

  addTask: (data) => {
    const now = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: now,
      updatedAt: now,
    };
    const tasks = [...get().tasks, task];
    set({ tasks });
    saveTasks(tasks);
    return task;
  },

  updateTask: (id, data) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
    );
    set({ tasks });
    saveTasks(tasks);
  },

  moveTask: (id, status) => {
    const tasks = get().tasks.map((t) =>
      t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t
    );
    set({ tasks });
    saveTasks(tasks);
  },

  deleteTask: (id) => {
    const tasks = get().tasks.filter((t) => t.id !== id);
    set({ tasks });
    saveTasks(tasks);
  },

  dismissMigration: () => set({ migrated: false }),
}));
