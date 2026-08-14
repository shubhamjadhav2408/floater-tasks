import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  CheckCircle2,
  Tag,
  Download,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  SlidersHorizontal,
  RotateCcw,
  Mic,
  Loader2,
  Bell,
  BellOff,
} from 'lucide-react';
import { transcribeAudio } from '../utils/transcriber';
import {
  AppMode,
  Category,
  DockPosition,
  FilterType,
  Task,
  TaskStats as ITaskStats,
  ThemeMode,
} from '../types';
import { TaskItem } from './TaskItem';
import { TaskStats } from './TaskStats';

interface FloatingWidgetProps {
  tasks: Task[];
  categories: Category[];
  stats: ITaskStats;
  dockPosition: DockPosition;
  appMode: AppMode;
  themeMode: ThemeMode;
  soundEnabled: boolean;
  filter: FilterType;
  selectedCategory: string;
  searchQuery: string;
  onSetFilter: (filter: FilterType) => void;
  onSetSelectedCategory: (catId: string) => void;
  onSetSearchQuery: (query: string) => void;
  notificationsEnabled: boolean;
  onToggleNotifications: () => void;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onChangeDockPosition: (pos: DockPosition) => void;
  onChangeAppMode: (mode: AppMode) => void;
  onQuickAddTask: (title: string) => void;
  onToggleComplete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onOpenTaskModal: () => void;
  onOpenCategoryManager: () => void;
  onOpenExportModal: () => void;
  onClearCompleted: () => void;
}

export const FloatingWidget: React.FC<FloatingWidgetProps> = ({
  tasks,
  categories,
  stats,
  appMode,
  themeMode,
  soundEnabled,
  filter,
  selectedCategory,
  searchQuery,
  onSetFilter,
  onSetSelectedCategory,
  onSetSearchQuery,
  notificationsEnabled,
  onToggleNotifications,
  onToggleSound,
  onToggleTheme,
  onQuickAddTask,
  onToggleComplete,
  onTogglePin,
  onDeleteTask,
  onEditTask,
  onToggleSubtask,
  onAddSubtask,
  onDeleteSubtask,
  onOpenTaskModal,
  onOpenCategoryManager,
  onOpenExportModal,
  onClearCompleted,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingStartRef = useRef<number>(0);

  const isFullscreen = appMode === 'fullscreen';

  const handleQuickInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onQuickAddTask(quickInput.trim());
    setQuickInput('');
  };

  const handleMicClick = async () => {
    if (isListening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        console.error('❌ Microphone API not available. Check System Settings → Privacy & Security → Microphone.');
        setQuickInput('Error: Mic API not found');
        setTimeout(() => setQuickInput(''), 3000);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Use 100ms timeslices to ensure data is available even for short recordings
      const mediaRecorder = new MediaRecorder(stream, { audioBitsPerSecond: 128000 });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });

        const elapsed = Date.now() - recordingStartRef.current;
        if (elapsed < 800 || audioBlob.size < 1000) {
          // Recording was too short (under 800ms) or empty. Discard silently.
          return;
        }

        setIsTranscribing(true);
        try {
          // Race transcription against a 30-second timeout
          const timeoutPromise = new Promise<never>((_, reject) =>
            setTimeout(() => reject(new Error('Transcription timed out after 30s. Check if speech recognition permission was granted.')), 30000)
          );
          const text = await Promise.race([transcribeAudio(audioBlob), timeoutPromise]);
          if (text) {
            setQuickInput(prev => prev ? prev + ' ' + text : text);
          } else {
            console.warn('⚠️ No speech detected.');
          }
        } catch (error: any) {
          console.error('Transcription failed:', error);
          // Show error temporarily in the input box instead of a blocking alert
          const prev = quickInput;
          setQuickInput('❌ Error: ' + (error?.message ?? error));
          setTimeout(() => setQuickInput(prev), 4000);
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start(100); // 100ms timeslices
      recordingStartRef.current = Date.now();
      setIsListening(true);
    } catch (error: any) {
      console.error('Microphone access denied:', error);
      setQuickInput('❌ Mic denied. Check System Settings.');
      setTimeout(() => setQuickInput(''), 4000);
    }
  };

  return (
    <div
      className="flex flex-col h-screen w-screen bg-apple-glass backdrop-blur-3xl text-apple-text overflow-hidden font-sans"
    >
      {/* HEADER BAR */}
      <div className="flex items-center justify-between pl-[72px] pr-4 py-3 border-b border-apple-border-light bg-transparent select-none shrink-0" data-tauri-drag-region>
        <div className="flex items-center gap-2.5 pointer-events-none">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-apple-text text-sm tracking-tight">
              Tasks
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-apple-surface text-apple-text-muted border border-apple-border-light">
              {stats.active} active
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1">
          {/* Search Toggle */}
            <button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-1.5 rounded-md transition-colors ${
                showSearch || searchQuery
                  ? 'bg-apple-surface-active text-apple-blue'
                  : 'text-apple-text-muted hover:text-apple-text hover:bg-apple-surface'
              }`}
              title="Search tasks"
            >
            <Search className="h-3.5 w-3.5" />
          </button>

          {/* Sound Toggle */}
            <button
              onClick={onToggleSound}
              className={`p-1.5 rounded-md transition-colors ${
                soundEnabled ? 'text-apple-text hover:bg-apple-surface' : 'text-apple-text-muted hover:text-apple-text hover:bg-apple-surface'
              }`}
              title={soundEnabled ? 'Sound enabled' : 'Sound muted'}
            >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {/* Notifications Toggle */}
          <button
              onClick={onToggleNotifications}
              className={`p-1.5 rounded-md transition-colors ${
                notificationsEnabled ? 'text-apple-text hover:bg-apple-surface' : 'text-apple-text-muted hover:text-apple-text hover:bg-apple-surface'
              }`}
              title={notificationsEnabled ? 'Notifications enabled' : 'Notifications muted'}
            >
            {notificationsEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
          </button>

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-1.5 rounded-md text-apple-text-muted hover:text-apple-text hover:bg-apple-surface transition-colors"
            title="Toggle Theme"
          >
            {themeMode === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* QUICK ADD ENTRY FIELD */}
      <div className="p-3 bg-apple-glass border-b border-apple-border-light shrink-0">
        <form onSubmit={handleQuickInputSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="+ Add task... (Press Enter)"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              className="w-full pl-3 pr-16 py-2 bg-apple-surface border border-apple-border rounded-lg text-xs font-sans text-apple-text placeholder:text-apple-text-muted focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all shadow-sm"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {quickInput && (
                <button
                  type="button"
                  onClick={() => setQuickInput('')}
                  className="text-apple-text-muted hover:text-apple-text text-xs px-1"
                >
                  ×
                </button>
              )}
              <button
                type="button"
                onClick={handleMicClick}
                disabled={isTranscribing}
                className={`p-2 rounded-lg transition-all ${
                  isListening
                    ? 'bg-red-500/20 text-red-500 ring-1 ring-red-400'
                    : 'text-apple-text-muted hover:text-apple-text hover:bg-apple-surface'
                } ${isTranscribing ? 'opacity-50 cursor-not-allowed' : ''}`}
                title={isListening ? 'Click to stop recording' : 'Click to record voice task'}
              >
                {isTranscribing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Mic className={`h-3.5 w-3.5 ${isListening ? 'animate-pulse' : ''}`} />
                )}
              </button>
            </div>
          </div>

          {/* Mic status bar */}
          {(isListening || isTranscribing) && (
            <div className="mt-1.5 text-[10px] font-mono flex items-center gap-2">
              {isListening && (
                <span className="text-red-500 animate-pulse">🎙 Recording... speak your task, then click mic to stop</span>
              )}
              {isTranscribing && (
                <span className="text-orange-500">✦ Transcribing...</span>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={!quickInput.trim()}
            className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg disabled:opacity-30 transition-all shrink-0"
            title="Add task"
          >
            <Plus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenTaskModal}
            className="px-2.5 py-2 bg-apple-surface hover:bg-apple-surface-hover border border-apple-border text-apple-text-muted rounded-lg text-xs font-sans transition-colors shrink-0 flex items-center gap-1.5 shadow-sm"
            title="Open advanced task form"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-500" />
            <span className="hidden sm:inline">Options</span>
          </button>
        </form>

        {/* SEARCH BAR (If toggled) */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2"
            >
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-apple-text-muted" />
                <input
                  type="text"
                  placeholder="Filter tasks..."
                  value={searchQuery}
                  onChange={(e) => onSetSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-apple-surface border border-apple-border rounded-lg text-xs font-mono text-apple-text focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* FILTER TABS & CATEGORIES BAR */}
      <div className="px-3 py-2 bg-transparent border-b border-apple-border-light flex items-center justify-between gap-2 overflow-x-auto custom-scrollbar shrink-0">
        {/* Status Filter Chips (Segmented Control) */}
        <div className="flex items-center p-0.5 bg-apple-surface rounded-lg shrink-0">
          {(['all', 'active', 'today', 'urgent', 'completed'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => onSetFilter(f)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-all shrink-0 ${
                filter === f
                  ? 'bg-apple-surface-active text-apple-text shadow-sm'
                  : 'text-apple-text-muted hover:text-apple-text'
              }`}
            >
              {f === 'today' ? 'today' : f}
            </button>
          ))}
        </div>

        {/* Category dropdown */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => onSetSelectedCategory(e.target.value)}
            className="pl-2.5 pr-6 py-1 bg-apple-surface hover:bg-apple-surface-hover border border-apple-border rounded-lg text-xs font-sans text-apple-text shrink-0 focus:outline-none shadow-sm cursor-pointer transition-colors appearance-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-apple-text-muted">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
          </div>
        </div>
      </div>

      {/* TASK LIST DISPLAY AREA */}
      <div className="flex-1 p-3 overflow-y-auto custom-scrollbar space-y-2 min-h-[220px]">
        {tasks.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <CheckCircle2 className="h-6 w-6 mx-auto text-apple-text-muted" />
            <p className="text-xs text-apple-text-muted">
              {searchQuery || filter !== 'all' || selectedCategory !== 'all'
                ? 'Try resetting active search or filters.'
                : 'All caught up! Add a new task above.'}
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              categories={categories}
              onToggleComplete={onToggleComplete}
              onTogglePin={onTogglePin}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
              onToggleSubtask={onToggleSubtask}
              onAddSubtask={onAddSubtask}
              onDeleteSubtask={onDeleteSubtask}
              compact={!isFullscreen}
            />
          ))
        )}
      </div>

      {/* BOTTOM TOOLBAR / STATS FOOTER */}
      <div className="px-3.5 py-2.5 bg-transparent border-t border-apple-border-light flex items-center justify-between gap-2 shrink-0 text-xs font-sans">
        {/* Progress summary */}
        <TaskStats stats={stats} compact />

        {/* Quick Footer Tools */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onOpenCategoryManager}
            className="p-1.5 rounded text-apple-text-muted hover:text-apple-text hover:bg-apple-surface transition-colors"
            title="Manage Categories"
          >
            <Tag className="h-3.5 w-3.5" />
          </button>

          <button
            onClick={onOpenExportModal}
            className="p-1.5 rounded text-apple-text-muted hover:text-apple-text hover:bg-apple-surface transition-colors"
            title="Backup & Export"
          >
            <Download className="h-3.5 w-3.5" />
          </button>

          {stats.completed > 0 && (
            <button
              onClick={onClearCompleted}
              className="px-2 py-1 text-[10px] text-apple-text-muted hover:text-red-600 hover:bg-red-50 rounded transition-colors flex items-center gap-1"
              title="Clear completed tasks"
            >
              <RotateCcw className="h-3 w-3" /> clear_done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
