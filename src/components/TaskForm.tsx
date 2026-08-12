import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Calendar, Trash2, Check, Sparkles } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs font-mono">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-[#141417] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-zinc-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800 bg-[#18181b]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-400" />
            <h3 className="font-bold text-white text-xs tracking-tight">
              {initialTask ? 'edit_task' : 'new_task'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1 text-xs">
          {/* Title */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              task_title *
            </label>
            <input
              type="text"
              required
              placeholder="Task name..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
              className="w-full px-3 py-2 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              description / notes
            </label>
            <textarea
              rows={2}
              placeholder="Notes, links, instructions..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600"
            />
          </div>

          {/* Category & Priority Row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Category */}
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
                <option value="urgent">Urgent 🔥</option>
              </select>
            </div>
          </div>

          {/* Quick Date Shortcuts & Date/Time pickers */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-zinc-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                due_date & time
              </label>
              <div className="flex items-center gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => handleSetQuickDate('today')}
                  className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                >
                  today
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickDate('tomorrow')}
                  className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                >
                  tomorrow
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none"
              />
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Subtasks Builder */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              subtasks ({subtasks.length})
            </label>
            <div className="space-y-1.5 mb-2">
              {subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between px-3 py-1.5 bg-[#18181b] border border-zinc-800/60 rounded text-xs"
                >
                  <span className="text-zinc-300 truncate">{sub.title}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(sub.id)}
                    className="text-zinc-500 hover:text-red-400 p-0.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="+ add subtask step..."
                value={subtaskInput}
                onChange={(e) => setSubtaskInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 px-3 py-1.5 bg-[#18181b] border border-zinc-800 rounded-lg text-xs font-mono text-zinc-100 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                disabled={!subtaskInput.trim()}
                className="px-3 py-1.5 bg-zinc-800 text-zinc-200 rounded-lg font-mono text-xs hover:bg-zinc-700 disabled:opacity-30 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Pin & Duration options */}
          <div className="pt-2 flex items-center justify-between border-t border-zinc-800 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-zinc-300">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="rounded border-zinc-700 bg-zinc-800 text-blue-500 h-4 w-4"
              />
              pin_to_top
            </label>

            <div className="flex items-center gap-1.5">
              <span className="text-zinc-500 text-[11px]">est_min:</span>
              <input
                type="number"
                min="1"
                max="480"
                value={estimatedMinutes || ''}
                onChange={(e) => setEstimatedMinutes(e.target.value ? Number(e.target.value) : undefined)}
                className="w-16 px-2 py-1 bg-[#18181b] border border-zinc-800 rounded text-xs font-mono text-zinc-100"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-3 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 text-xs font-mono transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-mono disabled:opacity-40 transition-all flex items-center gap-1.5"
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
