import { useTodos, useUpdateTodo, useDeleteTodo } from "@/hooks/use-todos";
import { type Todo } from "@shared/schema";
import { format, isPast, isToday, isTomorrow } from "date-fns";
import { 
  Check, 
  Trash2, 
  Calendar as CalendarIcon, 
  AlertCircle, 
  Clock,
  MoreVertical,
  Pencil
} from "lucide-react";
import { useState } from "react";
import { EditTodoDialog } from "./EditTodoDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface TodoListProps {
  filterStatus: "all" | "active" | "completed";
  filterPriority: "all" | "low" | "medium" | "high";
  sortBy: "dueDate" | "priority";
}

const PRIORITY_COLORS = {
  high: "text-red-600 bg-red-50 border-red-100 dark:bg-red-950/30 dark:border-red-900 dark:text-red-400",
  medium: "text-orange-600 bg-orange-50 border-orange-100 dark:bg-orange-950/30 dark:border-orange-900 dark:text-orange-400",
  low: "text-slate-600 bg-slate-50 border-slate-100 dark:bg-slate-900/50 dark:border-slate-800 dark:text-slate-400",
};

export function TodoList({ filterStatus, filterPriority, sortBy }: TodoListProps) {
  const { data: todos, isLoading, error } = useTodos();
  const { mutate: updateTodo } = useUpdateTodo();
  const { mutate: deleteTodo } = useDeleteTodo();
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-card rounded-2xl animate-pulse border border-border/50" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <h3 className="text-lg font-semibold text-foreground">Failed to load tasks</h3>
        <p className="text-muted-foreground">Please try again later.</p>
      </div>
    );
  }

  if (!todos?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-3xl border border-dashed border-border/60">
        <div className="bg-primary/5 p-4 rounded-full mb-6">
          <Check className="h-10 w-10 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">No tasks yet</h3>
        <p className="text-muted-foreground max-w-xs mx-auto">
          You're all caught up! Create a new task to get started on your next goal.
        </p>
      </div>
    );
  }

  const filteredTodos = todos
    .filter((todo) => {
      if (filterStatus === "active") return !todo.completed;
      if (filterStatus === "completed") return todo.completed;
      return true;
    })
    .filter((todo) => {
      if (filterPriority === "all") return true;
      return todo.priority === filterPriority;
    })
    .sort((a, b) => {
      if (sortBy === "priority") {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const pDiff = priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
        if (pDiff !== 0) return pDiff;
      }
      // Secondary sort by date (or primary if sortBy is dueDate)
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

  if (filteredTodos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">No tasks match your filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence mode="popLayout">
        {filteredTodos.map((todo) => (
          <motion.div
            key={todo.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "group relative bg-card rounded-2xl p-5 border border-border/50 shadow-sm hover:shadow-md transition-all duration-200",
              todo.completed && "bg-muted/30 border-transparent"
            )}
          >
            <div className="flex items-start gap-4">
              <Checkbox
                checked={todo.completed}
                onCheckedChange={(checked) => 
                  updateTodo({ id: todo.id, completed: !!checked })
                }
                className="mt-1 h-5 w-5 rounded-md border-2 border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
              />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className={cn(
                      "font-semibold text-lg leading-tight transition-all",
                      todo.completed ? "text-muted-foreground line-through decoration-border" : "text-foreground"
                    )}>
                      {todo.title}
                    </h3>
                    
                    {todo.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {todo.description}
                      </p>
                    )}
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40 rounded-xl">
                      <DropdownMenuItem onClick={() => setEditingTodo(todo)}>
                        <Pencil className="h-4 w-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        className="text-destructive focus:text-destructive"
                        onClick={() => deleteTodo(todo.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <span className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-medium border uppercase tracking-wider",
                    PRIORITY_COLORS[todo.priority as keyof typeof PRIORITY_COLORS]
                  )}>
                    {todo.priority}
                  </span>

                  {todo.dueDate && (
                    <div className={cn(
                      "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg transition-colors",
                      isPast(new Date(todo.dueDate)) && !isToday(new Date(todo.dueDate)) && !todo.completed
                        ? "text-destructive bg-destructive/5" 
                        : "text-muted-foreground bg-muted/50"
                    )}>
                      {isPast(new Date(todo.dueDate)) && !isToday(new Date(todo.dueDate)) ? (
                        <AlertCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CalendarIcon className="h-3.5 w-3.5" />
                      )}
                      {isToday(new Date(todo.dueDate)) 
                        ? "Today" 
                        : isTomorrow(new Date(todo.dueDate))
                        ? "Tomorrow"
                        : format(new Date(todo.dueDate), "MMM d, yyyy")}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {editingTodo && (
        <EditTodoDialog 
          todo={editingTodo} 
          open={!!editingTodo} 
          onOpenChange={(open) => !open && setEditingTodo(null)} 
        />
      )}
    </div>
  );
}
