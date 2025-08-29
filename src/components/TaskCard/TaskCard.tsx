import React, { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Alert,
} from "@mui/material";
import { Delete, Edit, MoreHoriz } from "@mui/icons-material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Draggable } from "@hello-pangea/dnd";
import type { Task } from "../../types/task";
import { useTaskStore } from "../../stores/taskStore";
import { taskApi } from "../../utils/api";

interface TaskCardProps {
  task: Task;
  index: number;
  onEdit: (task: Task) => void;
}

const STATUS: Record<string, { text: string; color: string }> = {
  backlog: { text: "backlog", color: "#e0e0e0" },
  inProgress: { text: "in progress", color: "#d6e4ff" },
  review: { text: "review", color: "#ffe7ba" },
  done: { text: "done", color: "#d9f7be" },
};

const TaskCard: React.FC<TaskCardProps> = ({ task, index, onEdit }) => {
  const { searchQuery, deleteTask } = useTaskStore();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const open = Boolean(anchorEl);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => setAnchorEl(null);

  const deleteMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onSuccess: (_, taskId) => {
      deleteTask(taskId);
      queryClient.setQueryData<Task[]>(["tasks"], (old = []) =>
        old.filter((t) => t.id !== taskId)
      );
    },
    onError: (err: Error) => {
      setError(err.message);
      setTimeout(() => setError(""), 2500);
    },
  });

  const handleDelete = () => {
    handleMenuClose();
    if (window.confirm("Delete this task?")) {
      deleteMutation.mutate(task.id);
    }
  };

  const handleEdit = () => {
    handleMenuClose();
    onEdit(task);
  };

  const highlight = (text: string) =>
    searchQuery
      ? text.split(new RegExp(`(${searchQuery})`, "gi")).map((part, i) =>
          part.toLowerCase() === searchQuery.toLowerCase() ? (
            <Box
              key={i}
              component="span"
              sx={{ bgcolor: "yellow", px: 0.3, borderRadius: 0.5 }}
            >
              {part}
            </Box>
          ) : (
            part
          )
        )
      : text;

  return (
    <Draggable draggableId={String(task.id)} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          sx={{
            mb: 2,
            borderRadius: 2,
            boxShadow: snapshot.isDragging ? 6 : 1,
            transition: "0.2s",
            cursor: snapshot.isDragging ? "grabbing" : "grab",
          }}
        >
          <CardContent sx={{ p: 2 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 1, py: 0 }}>
                {error}
              </Alert>
            )}

            {/* Title + Menu */}
            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                sx={{ fontSize: "0.95rem" }}
              >
                {highlight(task.title)}
              </Typography>
              <IconButton size="small" onClick={handleMenuOpen}>
                <MoreHoriz fontSize="small" />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleMenuClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                slotProps={{
                  paper: {
                    sx: {
                      borderRadius: 2,
                      boxShadow: 3,
                      minWidth: 140,
                    },
                  },
                }}
              >
                <MenuItem onClick={handleEdit}>
                  <Edit fontSize="small" sx={{ mr: 1 }} />
                  Edit
                </MenuItem>
                <MenuItem onClick={handleDelete} sx={{ color: "error.main" }}>
                  <Delete fontSize="small" sx={{ mr: 1 }} />
                  Delete
                </MenuItem>
              </Menu>
            </Box>

            {/* Description */}
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 2, minHeight: 36 }}
            >
              {highlight(task.description)}
            </Typography>

            {/* Footer */}
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Chip
                label={STATUS[task.column]?.text || task.column}
                sx={{
                  backgroundColor: STATUS[task.column]?.color,
                  textTransform: "lowercase",
                  fontSize: "0.75rem",
                  height: 22,
                }}
              />
            </Box>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
};

export default TaskCard;
