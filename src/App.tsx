/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  AppMode,
  Category,
  DockPosition,
  FilterType,
  Task,
  ThemeMode,
} from './types';
import {
  calculateTaskStats,
  filterTasks,
  playCompletionSound,
  triggerCompletionConfetti,
} from './utils/taskUtils';
import { FloatingWidget } from './components/FloatingWidget';
import { TaskForm } from './components/TaskForm';
import { CategoryManager } from './components/CategoryManager';
import { ExportImportModal } from './components/ExportImportModal';
import { Auth } from './components/Auth';
import { useSupabaseSync } from './hooks/useSupabaseSync';
import { useTaskNotifications } from './hooks/useTaskNotifications';
import { getCurrentWindow } from '@tauri-apps/api/window';

export default function App() {
  const { session, tasks, categories, loading, saveTask, deleteTask, saveCategory, deleteCategory } = useSupabaseSync();

  useEffect(() => {
    const appWindow = getCurrentWindow();
    appWindow.setAlwaysOnTop(true).catch(console.error);
  }, []);

  const [appMode, setAppMode] = useState<AppMode>('floating');
  const [dockPosition, setDockPosition] = useState<DockPosition>('bottom-right');
  const [themeMode, setThemeMode] = useState<ThemeMode>('dark');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Initialize background notifications
  const { notificationsEnabled, toggleNotifications } = useTaskNotifications(tasks);

  // Filter & Search states
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Sync dark mode class on document element
  useEffect(() => {
    if (themeMode === 'dark' || themeMode === 'glass') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  // Note: Persisting tasks/categories is now handled by saveTask and saveCategory via Supabase

  // Filtered & Sorted Tasks
  const filteredTasks = useMemo(() => {
    const list = filterTasks(tasks, filter, selectedCategory, searchQuery);
    
    // Sort logic: pinned first, then incomplete first, then priority, then createdAt
    return list.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      const priorityScore = { urgent: 4, high: 3, medium: 2, low: 1 };
      if (priorityScore[a.priority] !== priorityScore[b.priority]) {
        return priorityScore[b.priority] - priorityScore[a.priority];
      }

      return b.createdAt - a.createdAt;
    });
  }, [tasks, filter, selectedCategory, searchQuery]);

  // Calculate task statistics
  const stats = useMemo(() => calculateTaskStats(tasks), [tasks]);

  // Handlers
  const handleToggleComplete = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const nextCompleted = !task.completed;
    if (nextCompleted) {
      triggerCompletionConfetti();
      if (soundEnabled) playCompletionSound();
    }
    const updated = {
      ...task,
      completed: nextCompleted,
      completedAt: nextCompleted ? Date.now() : undefined,
    };
    saveTask(updated);
  };

  const handleTogglePin = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) saveTask({ ...task, pinned: !task.pinned });
  };

  const handleDeleteTask = (id: string) => {
    deleteTask(id);
  };

  const handleQuickAddTask = (title: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title: title.trim(),
      completed: false,
      priority: 'medium',
      categoryId: categories[0]?.id || 'work',
      dueDate: new Date().toISOString().split('T')[0],
      subtasks: [],
      createdAt: Date.now(),
      pinned: false,
    };
    saveTask(newTask);
  };

  const handleSaveTaskDetails = (taskData: Partial<Task>) => {
    if (taskData.id) {
      const existing = tasks.find(t => t.id === taskData.id);
      if (existing) saveTask({ ...existing, ...taskData } as Task);
    } else {
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: taskData.title || 'Untitled Task',
        description: taskData.description,
        completed: false,
        priority: taskData.priority || 'medium',
        categoryId: taskData.categoryId || (categories[0]?.id || 'work'),
        dueDate: taskData.dueDate,
        dueTime: taskData.dueTime,
        estimatedMinutes: taskData.estimatedMinutes,
        pinned: taskData.pinned || false,
        subtasks: taskData.subtasks || [],
        createdAt: Date.now(),
      };
      saveTask(newTask);
    }
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    saveTask({ ...task, subtasks: updatedSubtasks });
  };

  const handleAddSubtask = (taskId: string, subtaskTitle: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const newSub = {
      id: crypto.randomUUID(),
      title: subtaskTitle,
      completed: false,
    };
    saveTask({ ...task, subtasks: [...task.subtasks, newSub] });
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    saveTask({ ...task, subtasks: task.subtasks.filter((st) => st.id !== subtaskId) });
  };

  const handleAddCategory = (newCat: Category) => {
    saveCategory(newCat);
  };

  const handleDeleteCategory = (catId: string) => {
    if (categories.length <= 1) return;
    deleteCategory(catId);
    
    // Move tasks in deleted category to fallback
    const fallbackId = categories.find((c) => c.id !== catId)?.id || categories[0]?.id;
    if (fallbackId) {
      tasks.filter(t => t.categoryId === catId).forEach(t => saveTask({ ...t, categoryId: fallbackId }));
    }
  };

  const handleClearCompleted = () => {
    tasks.filter(t => t.completed).forEach(t => deleteTask(t.id));
  };

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-zinc-900 text-white">Loading...</div>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <>
      <FloatingWidget
        tasks={filteredTasks}
        categories={categories}
        stats={stats}
        dockPosition={dockPosition}
        appMode={appMode}
        themeMode={themeMode}
        soundEnabled={soundEnabled}
        filter={filter}
        selectedCategory={selectedCategory}
        searchQuery={searchQuery}
        notificationsEnabled={notificationsEnabled}
        onSetFilter={setFilter}
        onSetSelectedCategory={setSelectedCategory}
        onSetSearchQuery={setSearchQuery}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
        onToggleNotifications={toggleNotifications}
        onToggleTheme={() =>
          setThemeMode(themeMode === 'dark' ? 'light' : 'dark')
        }
        onChangeDockPosition={setDockPosition}
        onChangeAppMode={setAppMode}
        onQuickAddTask={handleQuickAddTask}
        onToggleComplete={handleToggleComplete}
        onTogglePin={handleTogglePin}
        onDeleteTask={handleDeleteTask}
        onEditTask={(t) => {
          setEditingTask(t);
          setIsTaskModalOpen(true);
        }}
        onToggleSubtask={handleToggleSubtask}
        onAddSubtask={handleAddSubtask}
        onDeleteSubtask={handleDeleteSubtask}
        onOpenTaskModal={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
        onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onClearCompleted={handleClearCompleted}
      />

      {/* Task Creation & Editing Modal */}
      <TaskForm
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTaskDetails}
        initialTask={editingTask}
        categories={categories}
      />

      {/* Category Manager Modal */}
      <CategoryManager
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        onDeleteCategory={handleDeleteCategory}
      />

      {/* Export / Backup Modal */}
      <ExportImportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        tasks={tasks}
        onImportTasks={(imported) => {
          imported.forEach(t => saveTask(t));
        }}
      />
    </>
  );
}
