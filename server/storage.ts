import { db } from "./db";
import { todos, type Todo, type InsertTodo } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getTodos(): Promise<Todo[]>;
  getTodo(id: string): Promise<Todo | undefined>;
  createTodo(todo: InsertTodo): Promise<Todo>;
  updateTodo(id: string, todo: Partial<InsertTodo>): Promise<Todo | undefined>;
  deleteTodo(id: string): Promise<void>;
  seed(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getTodos(): Promise<Todo[]> {
    return await db.select().from(todos);
  }

  async getTodo(id: string): Promise<Todo | undefined> {
    const [todo] = await db.select().from(todos).where(eq(todos.id, id));
    return todo;
  }

  async createTodo(insertTodo: InsertTodo): Promise<Todo> {
    const [todo] = await db.insert(todos).values(insertTodo).returning();
    return todo;
  }

  async updateTodo(id: string, updates: Partial<InsertTodo>): Promise<Todo | undefined> {
    const [updated] = await db
      .update(todos)
      .set(updates)
      .where(eq(todos.id, id))
      .returning();
    return updated;
  }

  async deleteTodo(id: string): Promise<void> {
    await db.delete(todos).where(eq(todos.id, id));
  }

  async seed(): Promise<void> {
    const existing = await this.getTodos();
    if (existing.length > 0) return;

    const seedData: InsertTodo[] = [
      {
        title: "Review Q1 Roadmap",
        description: "Analyze performance metrics and adjust quarterly goals.",
        priority: "high",
        dueDate: new Date(Date.now() + 86400000), // Tomorrow
        completed: false,
      },
      {
        title: "Team Sync",
        description: "Weekly sync with the engineering team to discuss blockers.",
        priority: "medium",
        dueDate: new Date(Date.now() + 172800000), // Day after tomorrow
        completed: false,
      },
      {
        title: "Update Documentation",
        description: "Refresh the API documentation with the latest endpoints.",
        priority: "low",
        completed: true,
      }
    ];

    await Promise.all(seedData.map(todo => this.createTodo(todo)));
  }
}

export const storage = new DatabaseStorage();
