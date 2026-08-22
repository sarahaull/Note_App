// store/useTodoStore.ts
import { create } from 'zustand';
import { Todo } from '../types/todo';
import { todoService } from '../services/todoService';

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
  loadTodos: () => Promise<void>;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  removeTodo: (id: string) => Promise<void>;
  // Tambahan baru agar tidak error di TodoScreen:
  updateTodo: (id: string, text: string) => Promise<void>;
  clearCompleted: () => Promise<void>;
  remainingTodos: () => number;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  isLoading: false,
  error: null,

  loadTodos: async () => {
    set({ isLoading: true, error: null });
    try {
      const todos = await todoService.fetchTodos();
      set({ todos, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  addTodo: async (text: string) => {
    try {
      const newTodo = await todoService.createTodo(text.trim());
      set((state) => ({
        todos: [newTodo, ...state.todos],
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  toggleTodo: async (id: string) => {
    try {
      const currentTodo = get().todos.find(t => t.id === id);
      if (!currentTodo) return;

      const updated = await todoService.updateTodo(id, {
        completed: !currentTodo.completed,
      });

      set((state) => ({
        todos: state.todos.map((todo) =>
          todo.id === id ? updated : todo
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  removeTodo: async (id: string) => {
    try {
      await todoService.deleteTodo(id);
      set((state) => ({
        todos: state.todos.filter((todo) => todo.id !== id),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  // ==========================================================
  // FUNGSI BARU (Update & Clear Completed)
  // ==========================================================

  updateTodo: async (id: string, text: string) => {
    try {
      const updated = await todoService.updateTodo(id, { text });
      set((state) => ({
        todos: state.todos.map((todo) =>
          todo.id === id ? updated : todo
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  clearCompleted: async () => {
    try {
      // Ambil semua todo yang sudah selesai
      const completedTodos = get().todos.filter(t => t.completed);
      
      // Hapus satu-persatu lewat service (atau kalau ada API bulk delete, bisa disesuaikan)
      await Promise.all(completedTodos.map(t => todoService.deleteTodo(t.id)));
      
      // Update state local dengan membuang yang sudah selesai
      set((state) => ({
        todos: state.todos.filter((todo) => !todo.completed),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  remainingTodos: () => {
    return get().todos.filter((todo) => !todo.completed).length;
  },
}));