import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { taskApi } from "../utils/api";
import { useTaskStore } from "../stores/taskStore";
import type { Task } from "../types/task";

export const useTasks = () => {
  const { deleteTask: deleteStoreTask } = useTaskStore();
  const queryClient = useQueryClient();

  // Fetch all tasks
  const { isLoading, error } = useQuery({
    queryKey: ["tasks"],
    queryFn: taskApi.getTasks,
  });

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: (newTask: Omit<Task, "id">) => taskApi.createTask(newTask),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });

  // Update task mutation
  const updateTaskMutation = useMutation({
    mutationFn: (updatedTask: Task) => taskApi.updateTask(updatedTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] }); // re-fetch tasks
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: (_, taskId) => {
      deleteStoreTask(taskId);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  return {
    isLoading,
    error,
    createTask: createTaskMutation.mutate,
    updateTask: updateTaskMutation.mutate,
    deleteTask: deleteTaskMutation.mutate,
  };
};
