import confetti from 'canvas-confetti';
import { Category, FilterType, Priority, Task, TaskStats } from '../types';

const STORAGE_KEY_TASKS = 'floater_tasks_v2';
const STORAGE_KEY_CATEGORIES = 'floater_categories_v2';

export function loadSavedTasks(defaultTasks: Task[]): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (!raw) return defaultTasks;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultTasks;
  } catch (e) {
    console.error('Failed to load saved tasks', e);
    return defaultTasks;
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
}

export function loadSavedCategories(defaultCategories: Category[]): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (!raw) return defaultCategories;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : defaultCategories;
  } catch (e) {
    console.error('Failed to load saved categories', e);
    return defaultCategories;
  }
}

export function saveCategoriesToStorage(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  } catch (e) {
    console.error('Failed to save categories', e);
  }
}

export function triggerCompletionConfetti() {
  try {
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'],
      disableForReducedMotion: true,
    });
  } catch {
    // Ignore if canvas-confetti fails
  }
}

export function playCompletionSound() {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Play a gentle double bell chime
    const playNote = (freq: number, startTime: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    playNote(523.25, now, 0.2); // C5
    playNote(659.25, now + 0.1, 0.35); // E5
  } catch {
    // Ignore web audio errors if blocked by browser policy
  }
}

export function formatDueDate(dateStr?: string, timeStr?: string): { text: string; isOverdue: boolean; isToday: boolean } {
  if (!dateStr) return { text: '', isOverdue: false, isToday: false };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dateStr.split('-').map(Number);
  const taskDate = new Date(year, month - 1, day);
  taskDate.setHours(0, 0, 0, 0);

  const diffDays = Math.round((taskDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
  
  let formattedDate = '';
  let isToday = false;
  let isOverdue = false;

  if (diffDays === 0) {
    formattedDate = 'Today';
    isToday = true;
  } else if (diffDays === 1) {
    formattedDate = 'Tomorrow';
  } else if (diffDays === -1) {
    formattedDate = 'Yesterday';
    isOverdue = true;
  } else if (diffDays < -1) {
    formattedDate = `${Math.abs(diffDays)} days ago`;
    isOverdue = true;
  } else {
    formattedDate = taskDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  if (timeStr) {
    formattedDate += ` @ ${timeStr}`;
  }

  return { text: formattedDate, isOverdue, isToday };
}

export function filterTasks(
  tasks: Task[],
  filter: FilterType,
  selectedCategory: string | 'all',
  searchQuery: string
): Task[] {
  const todayStr = new Date().toISOString().split('T')[0];

  return tasks.filter((task) => {
    // Category filter
    if (selectedCategory !== 'all' && task.categoryId !== selectedCategory) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchDesc = task.description?.toLowerCase().includes(query);
      const matchSub = task.subtasks.some((s) => s.title.toLowerCase().includes(query));
      if (!matchTitle && !matchDesc && !matchSub) return false;
    }

    // Status / Type Filter
    switch (filter) {
      case 'active':
        return !task.completed;
      case 'completed':
        return task.completed;
      case 'today':
        return task.dueDate === todayStr;
      case 'urgent':
        return task.priority === 'urgent' || task.priority === 'high';
      case 'pinned':
        return task.pinned;
      case 'all':
      default:
        return true;
    }
  });
}

export function calculateTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const urgent = tasks.filter((t) => !t.completed && (t.priority === 'urgent' || t.priority === 'high')).length;
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayCount = tasks.filter((t) => t.dueDate === todayStr && !t.completed).length;
  
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, active, urgent, todayCount, percent };
}

export function getPriorityBadgeColor(priority: Priority): { bg: string; text: string; label: string } {
  switch (priority) {
    case 'urgent':
      return { bg: 'bg-red-500/15 border-red-500/30', text: 'text-red-600 dark:text-red-400', label: 'Urgent' };
    case 'high':
      return { bg: 'bg-orange-500/15 border-orange-500/30', text: 'text-orange-600 dark:text-orange-400', label: 'High' };
    case 'medium':
      return { bg: 'bg-blue-500/15 border-blue-500/30', text: 'text-blue-600 dark:text-blue-400', label: 'Medium' };
    case 'low':
      return { bg: 'bg-slate-500/15 border-slate-500/30', text: 'text-slate-600 dark:text-slate-400', label: 'Low' };
  }
}

export function copyTasksAsPlainText(tasks: Task[]): string {
  const lines: string[] = ['📋 MY FLOATING TASK LIST', '-------------------------'];
  
  tasks.forEach((t) => {
    const mark = t.completed ? '[x]' : '[ ]';
    const prio = t.priority === 'urgent' ? '⚡ ' : t.priority === 'high' ? '🔥 ' : '';
    lines.push(`${mark} ${prio}${t.title}`);
    if (t.dueDate) {
      lines.push(`    Due: ${t.dueDate}`);
    }
    if (t.subtasks && t.subtasks.length > 0) {
      t.subtasks.forEach((sub) => {
        lines.push(`    ${sub.completed ? '  ✓' : '  ○'} ${sub.title}`);
      });
    }
  });

  return lines.join('\n');
}
