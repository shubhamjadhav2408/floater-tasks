export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string; // Tailwind color name or hex
  icon: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  categoryId: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  subtasks: SubTask[];
  createdAt: number;
  completedAt?: number;
  estimatedMinutes?: number;
  pinned?: boolean;
}

export type DockPosition = 'bottom-right' | 'top-right' | 'bottom-left' | 'top-left' | 'custom';

export type AppMode = 'floating' | 'bubble' | 'fullscreen';

export type FilterType = 'all' | 'active' | 'completed' | 'today' | 'urgent' | 'pinned';

export type ThemeMode = 'light' | 'dark' | 'glass';

export type BackgroundWallpaper = 'gradient' | 'minimal' | 'dark-space' | 'abstract' | 'workspace';

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
  urgent: number;
  todayCount: number;
  percent: number;
}
