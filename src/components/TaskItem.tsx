import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  Clock,
  Pin,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit2,
  Plus,
  Calendar,
  CheckCircle2,
} from 'lucide-react';
import { Category, Task } from '../types';
import { formatDueDate, getPriorityBadgeColor } from '../utils/taskUtils';

interface TaskItemProps {
  task: Task;
  categories: Category[];
  onToggleComplete: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, subtaskTitle: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  compact?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  categories,
  onToggleComplete,
  onTogglePin,
  onDelete,
  onEdit,
  onToggleSubtask,
  onAddSubtask,
  onDeleteSubtask,
  compact = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const category = categories.find((c) => c.id === task.categoryId) || {
    id: 'general',
    name: 'General',
    color: '#6B7280',
    icon: 'Tag',
  };

  const priorityBadge = getPriorityBadgeColor(task.priority);
  const dueInfo = formatDueDate(task.dueDate, task.dueTime);

  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const subtaskProgress = totalSubtasks === 0 ? 0 : Math.round((completedSubtasks / totalSubtasks) * 100);

  const handleAddSubtaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    onAddSubtask(task.id, newSubtaskTitle.trim());
    setNewSubtaskTitle('');
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15 }}
      className={`group relative rounded-lg border font-mono transition-all ${
        task.completed
          ? 'bg-zinc-50 dark:bg-[#18181b]/40 border-zinc-200 dark:border-zinc-800/60 opacity-60'
          : task.pinned
          ? 'bg-blue-50/50 dark:bg-[#1c1c20] border-blue-200 dark:border-zinc-700 shadow-sm'
          : 'bg-white dark:bg-[#18181b] border-zinc-200 dark:border-zinc-800/90 hover:border-zinc-300 dark:hover:border-zinc-700'
      }`}
    >
      <div className={`p-2.5 ${compact ? 'py-2 px-2.5' : ''}`}>
        <div className="flex items-start gap-2.5">
          {/* Checkbox */}
          <button
            onClick={() => onToggleComplete(task.id)}
            className={`shrink-0 flex items-center justify-center h-4 w-4 rounded-sm border transition-all ${
              task.completed
                ? 'bg-zinc-200 border-zinc-300 dark:bg-zinc-800 dark:border-zinc-700 text-zinc-500'
                : 'border-zinc-300 hover:border-zinc-400 dark:border-zinc-700 dark:hover:border-zinc-600 text-transparent hover:text-zinc-300 dark:hover:text-zinc-600'
            }`}
            title={task.completed ? 'Mark incomplete' : 'Mark complete'}
          >
            <Check className="h-3 w-3 stroke-[3]" />
          </button>

          {/* Main Content Area */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                <span
                  className={`text-xs transition-all break-words ${
                    task.completed
                      ? 'line-through text-zinc-500'
                      : 'text-zinc-900 dark:text-zinc-100 font-medium'
                  }`}
                >
                  {task.title}
                </span>

                {/* Priority Badge */}
                {task.priority !== 'low' && !task.completed && (
                  <span
                    className={`inline-flex items-center text-[10px] font-mono px-1 py-0.2 rounded border ${priorityBadge.bg} ${priorityBadge.text}`}
                  >
                    {priorityBadge.label}
                  </span>
                )}
              </div>

              {/* Action Buttons (Pin, Expand, Menu) */}
              <div className="flex items-center gap-1 shrink-0 opacity-80 group-hover:opacity-100">
                <button
                  onClick={() => onTogglePin(task.id)}
                  className={`p-1 rounded transition-colors ${
                    task.pinned
                      ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10'
                      : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                  title={task.pinned ? 'Unpin task' : 'Pin task'}
                >
                  <Pin className={`h-3 w-3 ${task.pinned ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => onEdit(task)}
                  className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                  title="Edit task"
                >
                  <Edit2 className="h-3 w-3" />
                </button>

                <button
                  onClick={() => onDelete(task.id)}
                  className="p-1 rounded text-zinc-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="h-3 w-3" />
                </button>

                {(task.description || totalSubtasks > 0) && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-1 rounded text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>
                )}
              </div>
            </div>

            {/* Sub-line metadata */}
            <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500 flex-wrap">
              {/* Category */}
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-600 dark:text-zinc-400">
                <span
                  className="h-1.5 w-1.5 rounded-full inline-block"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </span>

              {/* Due Date */}
              {dueInfo.text && (
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono ${
                    dueInfo.isOverdue && !task.completed
                      ? 'text-red-500 dark:text-red-400'
                      : dueInfo.isToday && !task.completed
                      ? 'text-amber-500 dark:text-amber-400'
                      : 'text-zinc-500'
                  }`}
                >
                  <Calendar className="h-2.5 w-2.5" />
                  {dueInfo.text}
                </span>
              )}

              {/* Subtasks counter */}
              {totalSubtasks > 0 && (
                <span
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="cursor-pointer inline-flex items-center gap-1 text-[10px] font-mono text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                  {completedSubtasks}/{totalSubtasks}
                </span>
              )}

              {/* Estimated minutes */}
              {task.estimatedMinutes && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-zinc-500">
                  <Clock className="h-2.5 w-2.5" />
                  {task.estimatedMinutes}m
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Expanded Details Section */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              className="mt-2 pt-2 border-t border-zinc-800/80 text-xs font-mono"
            >
              {/* Description */}
              {task.description && (
                <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap mb-2 leading-relaxed text-[11px]">
                  {task.description}
                </p>
              )}

              {/* Subtasks Progress */}
              {totalSubtasks > 0 && (
                <div className="mb-2">
                  <div className="flex justify-between items-center text-[10px] text-zinc-500 mb-1">
                    <span>subtasks</span>
                    <span>{subtaskProgress}%</span>
                  </div>
                  <div className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-200"
                      style={{ width: `${subtaskProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Subtasks List */}
              <div className="space-y-1">
                {task.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between group/sub bg-zinc-50 dark:bg-[#121215] p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
                  >
                    <button
                      onClick={() => onToggleSubtask(task.id, sub.id)}
                      className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300 text-left min-w-0 flex-1 text-xs"
                    >
                      <div
                        className={`h-3 w-3 rounded flex items-center justify-center border ${
                          sub.completed
                            ? 'bg-emerald-500 border-emerald-500 text-black'
                            : 'border-zinc-600'
                        }`}
                      >
                        {sub.completed && <Check className="h-2 w-2 stroke-[3]" />}
                      </div>
                      <span className={`truncate text-[11px] ${sub.completed ? 'line-through text-zinc-400 dark:text-zinc-500' : ''}`}>
                        {sub.title}
                      </span>
                    </button>
                    <button
                      onClick={() => onDeleteSubtask(task.id, sub.id)}
                      className="opacity-0 group-hover/sub:opacity-100 text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 p-0.5"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add subtask inline form */}
              <form onSubmit={handleAddSubtaskSubmit} className="mt-2 flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="+ subtask..."
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  className="flex-1 px-2 py-1 bg-zinc-50 dark:bg-[#121215] border border-zinc-200 dark:border-zinc-800 rounded text-xs font-mono focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                />
                <button
                  type="submit"
                  disabled={!newSubtaskTitle.trim()}
                  className="px-2 py-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200 rounded text-xs font-mono hover:bg-zinc-300 dark:hover:bg-zinc-700 disabled:opacity-30 transition-colors shrink-0"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
