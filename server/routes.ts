import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Seed the database on startup
  await storage.seed();

  app.get(api.todos.list.path, async (req, res) => {
    const todos = await storage.getTodos();
    res.json(todos);
  });

  app.post(api.todos.create.path, async (req, res) => {
    try {
      const input = api.todos.create.input.parse(req.body);
      const todo = await storage.createTodo(input);
      res.status(201).json(todo);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.todos.get.path, async (req, res) => {
    const todo = await storage.getTodo(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    res.json(todo);
  });

  app.patch(api.todos.update.path, async (req, res) => {
    try {
      const input = api.todos.update.input.parse(req.body);
      const updated = await storage.updateTodo(req.params.id, input);
      
      if (!updated) {
        return res.status(404).json({ message: 'Todo not found' });
      }
      
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.todos.delete.path, async (req, res) => {
    // Check if exists first to technically return 404 if not found (optional per spec but good practice)
    const existing = await storage.getTodo(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    
    await storage.deleteTodo(req.params.id);
    res.status(204).end();
  });

  return httpServer;
}
