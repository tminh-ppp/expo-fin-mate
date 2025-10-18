export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  age: number;
  avatar: string;
  createdAt: Date;
  updatedAt: Date;
  fullName?: string;
  chatSessionId: string;
  chatUserId: string
}
