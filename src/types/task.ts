export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskCategory = 'work' | 'personal' | 'health' | 'finance' | 'urgent' | 'shopping' | 'other';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface TaskComment {
  id: string;
  text: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  category: TaskCategory;
  status: TaskStatus;
  subtasks: SubTask[];
  comments: TaskComment[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  reviewTasks: number;
  priorityStats: Record<TaskPriority, number>;
  categoryStats: Record<TaskCategory, number>;
  completionRate: number;
  overdueTasks: number;
}
