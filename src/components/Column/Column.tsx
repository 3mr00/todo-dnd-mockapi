import React from "react";
import { Paper, Typography, Box } from "@mui/material";
import { Droppable } from "@hello-pangea/dnd";
import type { ColumnType } from "../../types/task";
import { useTaskStore } from "../../stores/taskStore";
import TaskCard from "../TaskCard/TaskCard";

interface ColumnProps {
  column: ColumnType;
  title: string;
  color: string;
  onEditTask: (task: any) => void;
}

const Column: React.FC<ColumnProps> = ({
  column,
  title,
  color,
  onEditTask,
}) => {
  const { tasks, searchQuery } = useTaskStore();

  const filteredTasks = tasks.filter(
    (t) =>
      t.column === column &&
      [t.title, t.description].some((f) =>
        f.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  return (
    <Paper
      elevation={0}
      sx={{
        flex: 1,
        minHeight: 500,
        maxHeight: 600, // optional, to constrain the column height
        p: 2,
        bgcolor: color,
        borderRadius: 3,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden", // hide horizontal overflow
      }}
    >
      {/* Column Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="subtitle1" fontWeight="bold">
          {title}
        </Typography>
        <Box
          sx={{
            fontSize: "0.75rem",
            fontWeight: "bold",
            bgcolor: "#f5f5f5",
            borderRadius: "50%",
            width: 28,
            height: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {filteredTasks.length}
        </Box>
      </Box>

      {/* Tasks List */}
      <Droppable droppableId={column}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.droppableProps}
            sx={{
              flex: 1,
              p: 1,
              overflowY: "auto", // vertical scroll
              overflowX: "hidden", // hide horizontal overflow
              borderRadius: 2,
              bgcolor: snapshot.isDraggingOver
                ? "rgba(0,0,0,0.04)"
                : "transparent",
              transition: "background-color 0.2s",
            }}
          >
            {filteredTasks.map((task, i) => (
              <TaskCard
                key={task.id}
                task={task}
                index={i}
                onEdit={onEditTask}
              />
            ))}

            {/* Placeholder text when empty */}
            {filteredTasks.length === 0 && (
              <Typography
                variant="body2"
                color="text.secondary"
                align="center"
                sx={{ mt: 2 }}
              >
                Drop tasks here
              </Typography>
            )}

            {provided.placeholder}
          </Box>
        )}
      </Droppable>
    </Paper>
  );
};

export default Column;
