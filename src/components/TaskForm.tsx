import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Calendar, Trash2, Check, CheckSquare } from 'lucide-react';
import { Category, Priority, Task, SubTask } from '../types';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  initialTask?: Task | null;
  categories: Category[];
}

export const TaskForm: React.FC<TaskFormProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTask,
  categories,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | undefined>(15);
  const [pinned, setPinned] = useState(false);
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [subtaskInput, setSubtaskInput] = useState('');

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title || '');
      setDescription(initialTask.description || '');
      setCategoryId(initialTask.categoryId || (categories[0]?.id || 'work'));
      setPriority(initialTask.priority || 'medium');
      setDueDate(initialTask.dueDate || '');
      setDueTime(initialTask.dueTime || '');
      setEstimatedMinutes(initialTask.estimatedMinutes);
      setPinned(initialTask.pinned || false);
      setSubtasks(initialTask.subtasks || []);
    } else {
      setTitle('');
      setDescription('');
      setCategoryId(categories[0]?.id || 'work');
      setPriority('medium');
      setDueDate('');
      setDueTime('');
      setEstimatedMinutes(15);
      setPinned(false);
      setSubtasks([]);
    }
  }, [initialTask, categories, isOpen]);

  if (!isOpen) return null;

  const handleAddSubtask = () => {
    if (!subtaskInput.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: 'st-' + Date.now() + Math.random(), title: subtaskInput.trim(), completed: false },
    ]);
    setSubtaskInput('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      ...(initialTask ? { id: initialTask.id } : {}),
      title: title.trim(),
      description: description.trim() || undefined,
      categoryId,
      priority,
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : undefined,
      pinned,
      subtasks,
    });

    onClose();
  };

  const handleSetQuickDate = (type: 'today' | 'tomorrow' | 'nextWeek') => {
    const today = new Date();
    if (type === 'today') {
      setDueDate(today.toISOString().split('T')[0]);
    } else if (type === 'tomorrow') {
      today.setDate(today.getDate() + 1);
      setDueDate(today.toISOString().split('T')[0]);
    } else if (type === 'nextWeek') {
      today.setDate(today.getDate() + 7);
      setDueDate(today.toISOString().split('T')[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 dark:bg-black/60 backdrop-blur-sm font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-apple-glass backdrop-blur-xl border border-apple-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-apple-text"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-apple-border-light bg-transparent">
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-apple-blue" />
            <h3 className="font-semibold text-apple-text text-sm tracking-tight">
              {initialTask ? 'Edit Task' : 'New Task'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-apple-text-muted hover:text-apple-text hover:bg-apple-surface transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1 text-xs">
          {/* Title */}
          <div>
            <label className="block text-xs text-apple-text-muted mb-1 font-medium capitalize">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="Task name..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              className="w-full px-3 py-2.5 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text placeholder:text-apple-text-muted/50 focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs text-apple-text-muted mb-1.5 font-medium capitalize">
              Description / Notes
            </label>
            <textarea
              rows={2}
              placeholder="Notes, links, instructions..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2.5 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text placeholder:text-apple-text-muted/50 focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all leading-relaxed"
            />
          </div>

          {/* Category & Priority Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs text-apple-text-muted mb-1.5 font-medium capitalize">
                Category
              </label>
              <div className="relative">
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all appearance-none cursor-pointer"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-apple-text-muted">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
                </div>
              </div>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs text-apple-text-muted mb-1.5 font-medium capitalize">
                Priority
              </label>
              <div className="relative">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full pl-3 pr-8 py-2 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all appearance-none cursor-pointer"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent 🔥</option>
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-apple-text-muted">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Date Shortcuts & Date/Time pickers */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-apple-text-muted flex items-center gap-1.5 font-medium capitalize">
                <Calendar className="h-3.5 w-3.5" />
                Due Date & Time
              </label>
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleSetQuickDate('today')}
                  className="px-2.5 py-1 rounded bg-apple-surface text-apple-text hover:bg-apple-surface-hover transition-colors font-medium capitalize"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickDate('tomorrow')}
                  className="px-2.5 py-1 rounded bg-apple-surface text-apple-text hover:bg-apple-surface-hover transition-colors font-medium capitalize"
                >
                  Tomorrow
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all cursor-pointer"
              />
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2.5 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all cursor-pointer"
              />
            </div>
          </div>

          {/* Subtasks Builder */}
          <div>
            <label className="block text-xs text-apple-text-muted mb-1 font-medium capitalize">
              Subtasks ({subtasks.length})
            </label>
            <div className="space-y-1.5 mb-2">
              {subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between px-3 py-1.5 bg-apple-surface border border-apple-border-light rounded text-xs"
                >
                  <span className="text-apple-text truncate">{sub.title}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(sub.id)}
                    className="text-apple-text-muted hover:text-red-500 p-0.5 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="+ Add subtask step..."
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 px-3 py-2.5 bg-apple-surface border border-apple-border rounded-lg text-sm font-sans text-apple-text focus:outline-none focus:border-apple-blue focus:ring-1 focus:ring-apple-blue transition-all"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                disabled={!subtaskInput.trim()}
                className="px-4 py-2.5 bg-apple-blue text-white rounded-lg font-medium text-sm hover:opacity-90 disabled:opacity-30 transition-all shadow-sm"
              >
                Add
              </button>
            </div>
          </div>

          {/* Pin & Duration options */}
          <div className="pt-3 flex items-center justify-between border-t border-apple-border-light text-xs mt-2">
            <label className="flex items-center gap-2 cursor-pointer text-apple-text-muted hover:text-apple-text transition-colors">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="rounded border-apple-border bg-apple-surface text-apple-blue h-4 w-4"
              />
              Pin to top
            </label>

            <div className="flex items-center gap-1.5">
              <span className="text-apple-text-muted text-[11px]">Est. Minutes:</span>
              <input
                type="number"
                min="1"
                max="480"
                value={estimatedMinutes || ''}
                onChange={(e) => setEstimatedMinutes(e.target.value ? Number(e.target.value) : undefined)}
                className="w-16 px-2 py-1 bg-apple-surface border border-apple-border rounded text-sm font-sans text-apple-text focus:outline-none focus:border-apple-blue text-center"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-apple-text-muted hover:text-apple-text hover:bg-apple-surface text-xs font-mono transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-5 py-2 bg-apple-blue hover:opacity-90 text-white rounded-lg text-xs font-mono disabled:opacity-40 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Check className="h-4 w-4" />
              {initialTask ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
