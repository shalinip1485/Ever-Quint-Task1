import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { Task, TaskStatus } from "@/types/task";
import { TaskCard } from "./TaskCard";
import { cn } from "@/lib/utils";
import { STATUS_LABELS } from "@/types/task";

interface BoardColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onEditTask: (task: Task) => void;
}

const statusDot: Record<TaskStatus, string> = {
  backlog: "bg-status-backlog",
  "in-progress": "bg-status-inprogress",
  done: "bg-status-done",
};

export function BoardColumn({ status, tasks, onEditTask }: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      className={cn(
        "flex flex-col min-w-[280px] max-w-[340px] w-full rounded-xl bg-muted/50 border border-transparent transition-colors",
        isOver && "border-primary/40 bg-accent/40"
      )}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50">
        <span className={cn("h-2.5 w-2.5 rounded-full", statusDot[status])} />
        <h2 className="text-sm font-semibold text-foreground">{STATUS_LABELS[status]}</h2>
        <span className="ml-auto text-xs font-mono text-muted-foreground bg-secondary rounded-full px-2 py-0.5">
          {tasks.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 p-2 space-y-2 overflow-y-auto scrollbar-thin min-h-[120px]"
      >
        <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-muted-foreground">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}
