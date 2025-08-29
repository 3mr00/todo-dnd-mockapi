import React, { useDeferredValue, useMemo, useEffect } from "react";
import { TextField, InputAdornment, Box, IconButton } from "@mui/material";
import { Search, Clear } from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import { useTaskStore } from "../../stores/taskStore";

type FormValues = {
  query: string;
};

const SearchBar: React.FC = () => {
  const { tasks, setSearchQuery } = useTaskStore();

  const { control, watch, setValue } = useForm<FormValues>({
    defaultValues: { query: "" },
  });

  const localQuery = watch("query");
  const deferredQuery = useDeferredValue(localQuery);

  useEffect(() => {
    setSearchQuery(deferredQuery);
  }, [deferredQuery, setSearchQuery]);

  console.log(tasks, "tasks");

  const handleClear = () => {
    setValue("query", "");
  };

  const endAdornment = useMemo(() => {
    if (!localQuery) return null;
    return (
      <InputAdornment position="end">
        <IconButton
          size="small"
          onClick={handleClear}
          sx={{ p: 0.5 }}
          edge="end"
        >
          <Clear fontSize="small" />
        </IconButton>
      </InputAdornment>
    );
  }, [localQuery]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        width: { xs: "100%", sm: "80%" },
        alignItems: "center",
      }}
    >
      <Controller
        name="query"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            placeholder="Search tasks..."
            fullWidth
            size="small"
            sx={{
              bgcolor: "background.paper",
              borderRadius: 1.5,
              "& .MuiOutlinedInput-root": {
                borderRadius: 1.5,
                px: 1,
                py: 0,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
              endAdornment,
            }}
          />
        )}
      />
    </Box>
  );
};

export default React.memo(SearchBar);
