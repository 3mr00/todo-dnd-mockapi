import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Box,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Task, ColumnType } from "../../types/task";
import { taskApi } from "../../utils/api";
import { useTaskStore } from "../../stores/taskStore";

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  initialData?: Task;
}

interface FormValues {
  title: string;
  description: string;
  column: ColumnType;
}

const TaskForm: React.FC<TaskFormProps> = ({ open, onClose, initialData }) => {
  const queryClient = useQueryClient();
  const { addTask, updateTask: updateStoreTask } = useTaskStore();
  const [apiError, setApiError] = React.useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      title: initialData?.title || "",
      description: initialData?.description || "",
      column: initialData?.column || "backlog",
    },
  });

  // Reset form values when modal opens/closes
  React.useEffect(() => {
    if (open) {
      reset({
        title: initialData?.title || "",
        description: initialData?.description || "",
        column: initialData?.column || "backlog",
      });
      setApiError("");
    }
  }, [open, initialData, reset]);

  const mutationConfig = {
    onSuccess: (savedTask: Task) => {
      if (initialData) {
        updateStoreTask(savedTask.id, savedTask);
        queryClient.setQueryData<Task[]>(
          ["tasks"],
          (old) =>
            old?.map((task) => (task.id === savedTask.id ? savedTask : task)) ||
            []
        );
      } else {
        addTask(savedTask);
        queryClient.setQueryData<Task[]>(["tasks"], (old) => [
          ...(old || []),
          savedTask,
        ]);
      }
      onClose();
    },
    onError: (error: Error) => {
      setApiError(error.message);
    },
  };

  const createMutation = useMutation({
    mutationFn: taskApi.createTask,
    ...mutationConfig,
  });

  const updateMutation = useMutation({
    mutationFn: taskApi.updateTask,
    ...mutationConfig,
  });

  const isLoading = createMutation.isPending || updateMutation.isPending;

  const onSubmit = (data: FormValues) => {
    const payload = {
      title: data.title.trim(),
      description: data.description.trim(),
      column: data.column,
    };

    if (initialData) {
      updateMutation.mutate({ ...initialData, ...payload });
    } else {
      createMutation.mutate(payload as Omit<Task, "id">);
    }
  };

  const handleClose = () => {
    reset({ title: "", description: "", column: "backlog" });
    setApiError("");
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{initialData ? "Edit Task" : "Create New Task"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            {apiError && (
              <Alert severity="error" onClose={() => setApiError("")}>
                {apiError}
              </Alert>
            )}

            <TextField
              label="Title"
              fullWidth
              disabled={isLoading}
              {...register("title", { required: "Title is required" })}
              error={!!errors.title}
              helperText={errors.title?.message}
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              rows={4}
              disabled={isLoading}
              {...register("description", {
                required: "Description is required",
              })}
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <TextField
              select
              label="Status"
              fullWidth
              disabled={isLoading}
              {...register("column")}
              defaultValue={initialData?.column || "backlog"}
            >
              <MenuItem value="backlog">Backlog</MenuItem>
              <MenuItem value="inProgress">In Progress</MenuItem>
              <MenuItem value="review">Review</MenuItem>
              <MenuItem value="done">Done</MenuItem>
            </TextField>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={16} /> : undefined}
          >
            {initialData ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default React.memo(TaskForm);
