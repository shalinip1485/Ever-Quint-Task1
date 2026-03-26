import { formatDistanceToNow } from "date-fns";
import { GripVertical, User } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "@/types/task";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
}

const priorityClasses: Record<string, string> = {
  high: "bg-priority-high/10 text-priority-high border-priority-high/20",
  medium: "bg-priority-medium/10 text-priority-medium border-priority-medium/20",
  low: "bg-muted text-muted-foreground border-border",
};

export function TaskCard({ task, onEdit }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-lg border bg-card p-3 shadow-sm transition-all hover:shadow-md cursor-pointer animate-slide-in",
        isDragging && "opacity-50 shadow-lg rotate-2"
      )}
      onClick={() => onEdit(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onEdit(task)}
      aria-label={`Task: ${task.title}`}
    >
      <div className="flex items-start gap-2">
        <button
          className="mt-0.5 cursor-grab opacity-0 group-hover:opacity-60 transition-opacity touch-none"
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge
              variant="outline"
              className={cn("text-[10px] px-1.5 py-0 font-medium", priorityClasses[task.priority])}
            >
              {task.priority}
            </Badge>
            <span className="text-xs text-muted-foreground truncate">
              {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
            </span>
          </div>

          <h3 className="text-sm font-medium text-card-foreground leading-snug mb-1 line-clamp-2">
            {task.title}
          </h3>

          {task.description && (
            <p className="text-xs text-muted-foreground line-clamp-1 mb-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {task.assignee && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                {task.assignee}
              </span>
            )}
            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
