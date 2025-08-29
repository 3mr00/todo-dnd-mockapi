import React, { useState, useEffect } from "react";
import type { DropResult } from "@hello-pangea/dnd";
import { DragDropContext } from "@hello-pangea/dnd";
import {
  Container,
  Typography,
  Box,
  CircularProgress,
  Alert,
  Button,
  Paper,
} from "@mui/material";
import { Add } from "@mui/icons-material";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useMutation,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Column from "./components/Column/Column";
import SearchBar from "./components/SearchBar/SearchBar";
import TaskForm from "./components/TaskForm/TaskForm";
import { useTaskStore } from "./stores/taskStore";
import { taskApi } from "./utils/api";
import type { Task, ColumnType } from "./types/task";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

// Loader for tasks
const TaskDataLoader: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { setTasks } = useTaskStore();
  const { isLoading, error, data } = useQuery({
    queryKey: ["tasks"],
    queryFn: taskApi.getTasks,
  });

  useEffect(() => {
    if (data) setTasks(data);
  }, [data, setTasks]);

  if (isLoading)
    return (
      <Box
        sx={{ display: "flex", justifyContent: "center", minHeight: "100vh" }}
      >
        <CircularProgress />
      </Box>
    );

  if (error)
    return (
      <Box
        sx={{ display: "flex", justifyContent: "center", minHeight: "100vh" }}
      >
        <Alert severity="error">Error: {(error as Error).message}</Alert>
      </Box>
    );

  return <>{children}</>;
};

const AppContent: React.FC = () => {
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { tasks, moveTask } = useTaskStore();

  const columns: { id: ColumnType; title: string; color: string }[] = [
    { id: "backlog", title: "Backlog", color: "#e3f2fd" },
    { id: "inProgress", title: "In Progress", color: "#fff3e0" },
    { id: "review", title: "Review", color: "#f3e5f5" },
    { id: "done", title: "Done", color: "#e8f5e8" },
  ];

  // ✅ Define the mutation here
  const updateTaskMutation = useMutation({
    mutationFn: (updatedTask: Task) => taskApi.updateTask(updatedTask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    )
      return;

    const taskId = draggableId;
    const task = tasks.find((t) => t.id.toString() === taskId.toString());
    const newColumn = destination.droppableId as ColumnType;

    if (!task) return;

    const updatedTask = { ...task, column: newColumn };

    // Optimistically update local store
    moveTask(taskId, newColumn);

    // Use the mutation to update backend
    updateTaskMutation.mutate(updatedTask, {
      onError: () => {
        // revert if API fails
        moveTask(taskId, task.column);
      },
    });
  };

  return (
    <Container
      maxWidth={false}
      disableGutters
      sx={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        p: 2,
      }}
    >
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          mb: 2,
          p: 1.5,
          borderRadius: 2,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.default",
        }}
      >
        <Typography variant="h5" align="center" fontWeight={600}>
          To-Do List Dashboard
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 1.5,
          }}
        >
          <SearchBar />
          <Button
            variant="contained"
            startIcon={<Add />}
            size="small"
            sx={{
              px: 2,
              py: 0.5,
              borderRadius: 1.5,
              textTransform: "none",
              fontWeight: 500,
              boxShadow: "none",
            }}
            onClick={() => {
              setEditingTask(null);
              setIsFormOpen(true);
            }}
          >
            Add Task
          </Button>
        </Box>
      </Paper>

      {/* Columns */}
      <Box
        sx={{
          flex: 1,
          display: { xs: "block", md: "flex" },
          gap: 2,
          overflowX: "auto",
          pb: 2,
        }}
      >
        <DragDropContext onDragEnd={handleDragEnd}>
          {columns.map((col) => (
            <Column
              key={col.id}
              column={col.id}
              title={col.title}
              color={col.color}
              onEditTask={(task) => {
                setEditingTask(task);
                setIsFormOpen(true);
              }}
            />
          ))}
        </DragDropContext>
      </Box>

      {/* Task Form */}
      <TaskForm
        open={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTask(null);
        }}
        initialData={editingTask || undefined}
      />
    </Container>
  );
};

const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <TaskDataLoader>
      <AppContent />
    </TaskDataLoader>
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>
);

export default App;
