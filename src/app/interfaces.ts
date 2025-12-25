
export interface IUser {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'developer' | 'observer';
}

export interface IProject {
  id: number;
  name: string;
  description: string;
  createdBy: number;
  createdAt: Date;
}

export interface ITask {
  id: number;
  title: string;
  description: string;
  status: 'new' | 'in-progress' | 'suspended' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigneeId: number | null;
  projectId: number;
  dueDate: Date | null;
  createdAt: Date;
}

export interface IComment {
  id: number;
  taskId: number;
  userId: number;
  content: string;
  createdAt: Date;
}

export interface IFilter {
  projectId?: number | null;
  status?: string | null;
  assigneeId?: number | null;
}