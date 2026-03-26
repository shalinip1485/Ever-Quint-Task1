import { useCallback, useEffect, useState } from "react";
import { DndContext, DragEndEvent, DragOverEvent, closestCorners, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { Plus, LayoutGrid, AlertTriangle } from "lucide-react";
import { useTaskStore } from "@/store/taskStore";
import { useTaskFilters } from "@/hooks/useTaskFilters";
import type { Task, TaskFormData, TaskStatus } from "@/types/task";
import { STATUSES } from "@/types/task";
import { isStorageAvailable } from "@/lib/storage";
import { BoardColumn } from "@/components/board/BoardColumn";
import { TaskModal } from "@/components/board/TaskModal";
import { FilterBar } from "@/components/board/FilterBar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function BoardView() {
  const { tasks, migrated, initialized, init, addTask, updateTask, deleteTask, moveTask, dismissMigration } =
    useTaskStore();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [storageOk] = useState(isStorageAvailable);

  const {
    filtered,
    search,
    statusFilter,
    priorityFilter,
    sortField,
    sortDir,
    setSearch,
    setStatusFilter,
    setPriorityFilter,
    setSortField,
    setSortDir,
  } = useTaskFilters(tasks);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (migrated) {
      toast({
        title: "Data migrated",
        description: "Your tasks were upgraded to the latest format.",
      });
      dismissMigration();
    }
  }, [migrated, toast, dismissMigration]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const taskId = active.id as string;
      const overId = over.id as string;

      // If dropped on a column
      if (["backlog", "in-progress", "done"].includes(overId)) {
        moveTask(taskId, overId as TaskStatus);
        return;
      }

      // If dropped on another task, get that task's status
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask) {
        moveTask(taskId, overTask.status);
      }
    },
    [moveTask, tasks]
  );

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const taskId = active.id as string;
      const overId = over.id as string;

      if (["backlog", "in-progress", "done"].includes(overId)) {
        const currentTask = tasks.find((t) => t.id === taskId);
        if (currentTask && currentTask.status !== overId) {
          moveTask(taskId, overId as TaskStatus);
        }
      }
    },
    [moveTask, tasks]
  );

  const handleSave = (data: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, data);
      toast({ title: "Task updated" });
    } else {
      addTask(data);
      toast({ title: "Task created" });
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteTask(id);
    toast({ title: "Task deleted", variant: "destructive" });
  };

  const tasksByStatus = (status: TaskStatus) =>
    filtered.filter((t) => t.status === status);

  if (!initialized) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <LayoutGrid className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground tracking-tight">Workflow Board</h1>
                <p className="text-xs text-muted-foreground">
                  {tasks.length} task{tasks.length !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
            <Button onClick={handleCreate} size="sm" className="gap-2">
              <Plus className="h-4 w-4" />
              New Task
            </Button>
          </div>

          <FilterBar
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            priorityFilter={priorityFilter}
            onPriorityFilterChange={setPriorityFilter}
            sortField={sortField}
            onSortFieldChange={setSortField}
            sortDir={sortDir}
            onSortDirChange={setSortDir}
          />
        </div>
      </header>

      {!storageOk && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-4">
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Storage is unavailable. Your tasks won't be persisted.
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {tasks.length === 0 && !search && statusFilter.length === 0 && !priorityFilter ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <LayoutGrid className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-1">No tasks yet</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first task to get started.
            </p>
            <Button onClick={handleCreate} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Task
            </Button>
          </div>
        ) : filtered.length === 0 && (search || statusFilter.length > 0 || priorityFilter) ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-sm text-muted-foreground">
              No tasks match your current filters.
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-2"
              onClick={() => {
                setSearch("");
                setStatusFilter([]);
                setPriorityFilter(null);
              }}
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
            onDragOver={handleDragOver}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {STATUSES.map((s) => (
                <BoardColumn
                  key={s.value}
                  status={s.value}
                  tasks={tasksByStatus(s.value)}
                  onEditTask={handleEdit}
                />
              ))}
            </div>
          </DndContext>
        )}
      </main>

      <TaskModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        task={editingTask}
        onSave={handleSave}
        onDelete={handleDelete}
      />
    </div>
  );
}
