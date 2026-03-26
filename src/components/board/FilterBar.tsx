import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import type { TaskPriority, TaskStatus } from "@/types/task";
import type { SortField, SortDir } from "@/hooks/useTaskFilters";
import { STATUSES, PRIORITIES } from "@/types/task";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface FilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  statusFilter: TaskStatus[];
  onStatusFilterChange: (v: TaskStatus[]) => void;
  priorityFilter: TaskPriority | null;
  onPriorityFilterChange: (v: TaskPriority | null) => void;
  sortField: SortField;
  onSortFieldChange: (v: SortField) => void;
  sortDir: SortDir;
  onSortDirChange: (v: SortDir) => void;
}

export function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  sortField,
  onSortFieldChange,
  sortDir,
  onSortDirChange,
}: FilterBarProps) {
  const activeFilterCount =
    statusFilter.length + (priorityFilter ? 1 : 0) + (search ? 1 : 0);

  const toggleStatus = (status: TaskStatus) => {
    if (statusFilter.includes(status)) {
      onStatusFilterChange(statusFilter.filter((s) => s !== status));
    } else {
      onStatusFilterChange([...statusFilter, status]);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="relative flex-1 min-w-[200px] max-w-[320px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks…"
          className="pl-9"
          aria-label="Search tasks"
        />
      </div>

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="default" className="text-[10px] px-1.5 py-0 ml-1">
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64" align="start">
          <div className="space-y-4">
            <div>
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Status
              </Label>
              <div className="space-y-2 mt-2">
                {STATUSES.map((s) => (
                  <div key={s.value} className="flex items-center gap-2">
                    <Checkbox
                      id={`filter-${s.value}`}
                      checked={statusFilter.includes(s.value)}
                      onCheckedChange={() => toggleStatus(s.value)}
                    />
                    <Label htmlFor={`filter-${s.value}`} className="text-sm font-normal cursor-pointer">
                      {s.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Priority
              </Label>
              <Select
                value={priorityFilter || "all"}
                onValueChange={(v) => onPriorityFilterChange(v === "all" ? null : (v as TaskPriority))}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(statusFilter.length > 0 || priorityFilter) && (
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => {
                  onStatusFilterChange([]);
                  onPriorityFilterChange(null);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <div className="flex items-center gap-1">
        <Select value={sortField} onValueChange={(v) => onSortFieldChange(v as SortField)}>
          <SelectTrigger className="w-[140px] h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Created date</SelectItem>
            <SelectItem value="updatedAt">Updated date</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => onSortDirChange(sortDir === "asc" ? "desc" : "asc")}
          aria-label={`Sort ${sortDir === "asc" ? "descending" : "ascending"}`}
        >
          <ArrowUpDown className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
