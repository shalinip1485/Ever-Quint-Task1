import type { Task } from "@/types/task";

const STORAGE_KEY = "team-workflow-tasks";
const VERSION_KEY = "team-workflow-version";
const CURRENT_VERSION = 2;

interface StorageV1Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  priority?: string;
  assignee?: string;
  createdAt?: string;
}

function migrateV1ToV2(tasks: StorageV1Task[]): Task[] {
  return tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description || "",
    status: (["backlog", "in-progress", "done"].includes(t.status) ? t.status : "backlog") as Task["status"],
    priority: (["low", "medium", "high"].includes(t.priority || "") ? t.priority : "medium") as Task["priority"],
    assignee: t.assignee || "",
    tags: [],
    createdAt: t.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

export function loadTasks(): { tasks: Task[]; migrated: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { tasks: [], migrated: false };

    const version = Number(localStorage.getItem(VERSION_KEY) || "1");
    let tasks = JSON.parse(raw);
    let migrated = false;

    if (version < 2) {
      tasks = migrateV1ToV2(tasks);
      migrated = true;
      saveTasks(tasks);
    }

    return { tasks, migrated };
  } catch {
    return { tasks: [], migrated: false };
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    localStorage.setItem(VERSION_KEY, String(CURRENT_VERSION));
  } catch (e) {
    console.error("Failed to save tasks", e);
  }
}

export function isStorageAvailable(): boolean {
  try {
    const test = "__storage_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}
