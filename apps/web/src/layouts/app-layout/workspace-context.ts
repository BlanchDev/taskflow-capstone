import type { Task } from "@taskflow/shared";
import { createContext, useContext } from "react";

interface WorkspaceActions {
  openCreate: (projectId?: string) => void;
  openEdit: (task: Task) => void;
  openDelete: (task: Task) => void;
}

export const WorkspaceContext = createContext<WorkspaceActions | null>(null);

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("Workspace provider is required");
  return workspace;
}

export type TaskDialogState =
  | { kind: "create"; projectId?: string }
  | { kind: "edit" | "delete"; task: Task };
