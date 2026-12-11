import type { User } from "./user.ts";

export type ProjectRole = "owner" | "admin" | "member";

export interface Project {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
}

export interface ProjectDetails extends Project {
  owner: User;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  role: ProjectRole;
  joinedAt: string;
  user: User;
}
