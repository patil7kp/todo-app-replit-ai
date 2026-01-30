import { DashboardLayout } from "@/components/DashboardLayout";
import { TodoList } from "@/components/TodoList";
import { CreateTodoDialog } from "@/components/CreateTodoDialog";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";
import { Search, Filter, SortAsc } from "lucide-react";
import { useTodos } from "@/hooks/use-todos";

export default function Home() {
  const [priorityFilter, setPriorityFilter] = useState<"all" | "low" | "medium" | "high">("all");
  const [sortBy, setSortBy] = useState<"dueDate" | "priority">("dueDate");
  const { data: todos } = useTodos();

  const completedCount = todos?.filter(t => t.completed).length || 0;
  const totalCount = todos?.length || 0;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <DashboardLayout>
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-display text-foreground tracking-tight">
            My Tasks
          </h1>
          <p className="mt-2 text-muted-foreground">
            You've completed <span className="text-primary font-semibold">{completedCount}</span> out of <span className="text-foreground font-medium">{totalCount}</span> tasks today.
          </p>
          
          {/* Progress Bar */}
          <div className="mt-4 h-2 w-full md:w-64 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-500 ease-out" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>

        <CreateTodoDialog />
      </div>

      {/* Controls Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
        <div className="md:col-span-8 space-y-6">
          <Tabs defaultValue="all" className="w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <TabsList className="bg-muted/50 p-1 rounded-xl h-auto self-start">
                <TabsTrigger value="all" className="rounded-lg px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">All</TabsTrigger>
                <TabsTrigger value="active" className="rounded-lg px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">Active</TabsTrigger>
                <TabsTrigger value="completed" className="rounded-lg px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">Completed</TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <SortAsc className="h-4 w-4 text-muted-foreground" />
                  <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                    <SelectTrigger className="w-[140px] h-9 rounded-lg border-border/60 bg-background">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dueDate">Due Date</SelectItem>
                      <SelectItem value="priority">Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={priorityFilter} onValueChange={(v: any) => setPriorityFilter(v)}>
                    <SelectTrigger className="w-[130px] h-9 rounded-lg border-border/60 bg-background">
                      <SelectValue placeholder="Priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Priorities</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <TabsContent value="all" className="mt-0">
              <TodoList filterStatus="all" filterPriority={priorityFilter} sortBy={sortBy} />
            </TabsContent>
            <TabsContent value="active" className="mt-0">
              <TodoList filterStatus="active" filterPriority={priorityFilter} sortBy={sortBy} />
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <TodoList filterStatus="completed" filterPriority={priorityFilter} sortBy={sortBy} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar / Illustration Area */}
        <div className="hidden md:block md:col-span-4 pl-6 border-l border-border/40">
           <div className="bg-card rounded-2xl p-6 border border-border/40 shadow-sm sticky top-24">
             <h3 className="font-display font-bold text-lg mb-4">Focus Mode</h3>
             <p className="text-sm text-muted-foreground mb-6">
               Get things done one at a time. Prioritize your tasks to stay on top of your schedule.
             </p>
             
             {/* Abstract minimalist shapes as illustration */}
             <div className="relative h-40 w-full rounded-xl overflow-hidden bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/10 flex items-center justify-center">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent"></div>
                <div className="h-16 w-16 bg-background rounded-2xl shadow-lg border border-border/50 rotate-12 flex items-center justify-center z-10">
                  <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                    <div className="h-4 w-4 rounded-sm bg-primary" />
                  </div>
                </div>
                <div className="h-12 w-12 bg-background/80 backdrop-blur-sm rounded-xl shadow-md border border-border/50 -rotate-6 absolute -bottom-2 right-10"></div>
             </div>
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
