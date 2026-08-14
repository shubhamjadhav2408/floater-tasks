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
      className={`group relative rounded-xl border font-mono transition-all ${
        task.completed
          ? 'bg-apple-surface/40 border-transparent opacity-60'
          : task.pinned
          ? 'bg-apple-blue/10 border-apple-blue/30 shadow-sm'
          : 'bg-apple-surface border-apple-border hover:bg-apple-surface-hover hover:border-apple-border shadow-sm'
      }`}
    >
      <div className={`p-2.5 ${compact ? 'py-2 px-2.5' : ''}`}>
        <div className="flex items-start gap-2.5">
          {/* Checkbox */}
          <button
            onClick={() => onToggleComplete(task.id)}
            className={`shrink-0 flex items-center justify-center h-4 w-4 rounded-sm border transition-all ${
              task.completed
                ? 'bg-apple-surface-active border-apple-border-light text-apple-text-muted'
                : 'border-apple-border hover:border-apple-border-light text-transparent hover:text-apple-text-muted'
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
                      ? 'line-through text-apple-text-muted opacity-60'
                      : 'text-apple-text font-medium'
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
                  className={`p-1 rounded transition-all ${
                    task.pinned
                      ? 'text-apple-blue bg-apple-surface-active'
                      : 'text-apple-text-muted hover:text-apple-text hover:bg-apple-surface'
                  }`}
                  title={task.pinned ? 'Unpin task' : 'Pin task'}
                >
                  <Pin className={`h-3 w-3 ${task.pinned ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => onEdit(task)}
                  className="p-1 rounded text-apple-text-muted hover:text-apple-text hover:bg-apple-surface transition-colors"
                  title="Edit task"
                >
                  <Edit2 className="h-3 w-3" />
                </button>

                <button
                  onClick={() => onDelete(task.id)}
                  className="p-1 rounded text-apple-text-muted hover:text-red-500 hover:bg-apple-surface transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="h-3 w-3" />
                </button>

                {(task.description || totalSubtasks > 0) && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-1 rounded text-apple-text-muted hover:text-apple-text hover:bg-apple-surface transition-colors"
                    title={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  </button>
                )}
              </div>
            </div>

            {/* Sub-line metadata */}
            <div className="mt-1 flex items-center gap-2 text-[11px] text-apple-text-muted flex-wrap">
              {/* Category */}
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-apple-text-muted">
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
                      ? 'text-red-500'
                      : dueInfo.isToday && !task.completed
                      ? 'text-orange-500'
                      : 'text-apple-text-muted'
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
                  className="cursor-pointer inline-flex items-center gap-1 text-[10px] font-mono text-apple-text-muted hover:text-apple-text"
                  title="Start timer"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" />
                  {completedSubtasks}/{totalSubtasks}
                </span>
              )}

              {/* Estimated minutes */}
              {task.estimatedMinutes && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-apple-text-muted">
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
              className="mt-2 pt-2 border-t border-apple-border text-xs font-mono"
            >
              {/* Description */}
              {task.description && (
                <p className="text-apple-text-muted whitespace-pre-wrap mb-2 leading-relaxed text-[11px]">
                  {task.description}
                </p>
              )}

              {/* Subtasks Progress */}
              {totalSubtasks > 0 && (
                <div className="mb-2">
                  <div className="w-full h-1 bg-apple-surface-active rounded-full overflow-hidden">
                    <div
                      className="h-full bg-apple-blue transition-all duration-300"
                      style={{ width: `${subtaskProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Subtasks List */}
              <div className="space-y-1 mt-2">
                {task.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between group/sub bg-apple-surface p-1.5 rounded hover:bg-apple-surface-hover"
                  >
                    <button
                      onClick={() => onToggleSubtask(task.id, sub.id)}
                      className="flex items-center gap-2 text-apple-text text-left min-w-0 flex-1 text-xs"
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
                      <span className={`truncate text-[11px] ${sub.completed ? 'line-through text-apple-text-muted' : ''}`}>
                        {sub.title}
                      </span>
                    </button>
                    <button
                      onClick={() => onDeleteSubtask(task.id, sub.id)}
                      className="opacity-0 group-hover/sub:opacity-100 text-apple-text-muted hover:text-red-500 p-0.5"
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
                  className="flex-1 px-2 py-1 bg-apple-surface border border-apple-border rounded text-xs font-mono focus:outline-none focus:border-apple-blue text-apple-text placeholder:text-apple-text-muted/50"
                />
                <button
                  type="submit"
                  disabled={!newSubtaskTitle.trim()}
                  className="px-2 py-1 bg-apple-surface-active text-apple-text rounded text-xs font-mono hover:bg-apple-surface-hover disabled:opacity-30 transition-colors shrink-0"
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
