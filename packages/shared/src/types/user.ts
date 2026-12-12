export interface User {
  id: string;
  name: string;
}

export interface UserDetails extends User {
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
}
