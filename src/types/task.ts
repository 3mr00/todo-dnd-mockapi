export interface Task {
  id: number;
  title: string;
  description: string;
  column: "backlog" | "inProgress" | "review" | "done";
}

export type ColumnType = "backlog" | "inProgress" | "review" | "done";

export interface Column {
  id: ColumnType;
  title: string;
}
