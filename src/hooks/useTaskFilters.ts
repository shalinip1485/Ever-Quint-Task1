import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

export type SortField = "createdAt" | "updatedAt" | "priority";
export type SortDir = "asc" | "desc";

const PRIORITY_ORDER: Record<TaskPriority, number> = { high: 3, medium: 2, low: 1 };

export function useTaskFilters(tasks: Task[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("q") || "";
  const statusFilter = searchParams.getAll("status") as TaskStatus[];
  const priorityFilter = searchParams.get("priority") as TaskPriority | null;
  const sortField = (searchParams.get("sort") || "createdAt") as SortField;
  const sortDir = (searchParams.get("dir") || "desc") as SortDir;

  const setFilter = useCallback(
    (key: string, value: string | string[] | null) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete(key);
        if (value === null) return next;
        if (Array.isArray(value)) {
          value.forEach((v) => next.append(key, v));
        } else {
          next.set(key, value);
        }
        return next;
      }, { replace: true });
    },
    [setSearchParams]
  );

  const filtered = useMemo(() => {
    let result = tasks;

    if (statusFilter.length > 0) {
      result = result.filter((t) => statusFilter.includes(t.status));
    }
    if (priorityFilter) {
      result = result.filter((t) => t.priority === priorityFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortField === "priority") {
        cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      } else {
        cmp = new Date(a[sortField]).getTime() - new Date(b[sortField]).getTime();
      }
      return sortDir === "desc" ? -cmp : cmp;
    });

    return result;
  }, [tasks, statusFilter, priorityFilter, search, sortField, sortDir]);

  return {
    filtered,
    search,
    statusFilter,
    priorityFilter,
    sortField,
    sortDir,
    setSearch: (v: string) => setFilter("q", v || null),
    setStatusFilter: (v: TaskStatus[]) => setFilter("status", v.length ? v : null),
    setPriorityFilter: (v: TaskPriority | null) => setFilter("priority", v),
    setSortField: (v: SortField) => setFilter("sort", v),
    setSortDir: (v: SortDir) => setFilter("dir", v),
  };
}
