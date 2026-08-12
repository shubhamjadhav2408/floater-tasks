import { Category, Task } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'Work', color: '#3B82F6', icon: 'Briefcase' },
  { id: 'personal', name: 'Personal', color: '#10B981', icon: 'User' },
  { id: 'urgent', name: 'Urgents', color: '#EF4444', icon: 'Zap' },
  { id: 'shopping', name: 'Shopping', color: '#F59E0B', icon: 'ShoppingCart' },
  { id: 'fitness', name: 'Health', color: '#8B5CF6', icon: 'Heart' },
];

export const INITIAL_TASKS: Task[] = [];
