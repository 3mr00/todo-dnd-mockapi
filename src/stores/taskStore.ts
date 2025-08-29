import { create } from "zustand";
import type { Task, ColumnType } from "../types/task";

interface TaskState {
  tasks: Task[];
  searchQuery: string;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string | number, updates: Partial<Task>) => void;
  deleteTask: (id: string | number) => void;
  setSearchQuery: (query: string) => void;
  moveTask: (taskId: string | number, column: ColumnType) => void;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  searchQuery: "",
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id.toString() === id.toString() ? { ...task, ...updates } : task
      ),
    })),
  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((task) => task.id.toString() !== id.toString()),
    })),
  setSearchQuery: (query) => set({ searchQuery: query }),
  moveTask: (taskId, column) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id.toString() === taskId.toString() ? { ...task, column } : task
      ),
    })),
}));
