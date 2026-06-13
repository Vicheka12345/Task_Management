import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { Calendar, CheckSquare, MessageSquare, Trash2, Edit3, ArrowRight, ArrowLeft } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onToggleComplete: (id: string) => void;
}

export const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleComplete
}: TaskCardProps) => {
  const isCompleted = task.status === 'completed';
  const totalSubtasks = task.subtasks.length;
  const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
  const subtaskPercentage = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  // Curated color mappings for priorities
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'low':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20';
      case 'medium':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
      case 'high':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20';
      case 'critical':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 animate-pulse';
    }
  };

  // Status flow helper
  const getNextStatus = (current: TaskStatus): TaskStatus | null => {
    if (current === 'todo') return 'in_progress';
    if (current === 'in_progress') return 'review';
    if (current === 'review') return 'completed';
    return null;
  };

  const getPrevStatus = (current: TaskStatus): TaskStatus | null => {
    if (current === 'completed') return 'review';
    if (current === 'review') return 'in_progress';
    if (current === 'in_progress') return 'todo';
    return null;
  };

  // Formatting date string
  const formatDueDate = (dateStr: string) => {
    if (!dateStr) return 'No due date';
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const isOverdue = (dateStr: string) => {
    if (!dateStr || isCompleted) return false;
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    return date.getTime() < today.getTime();
  };

  const nextStatus = getNextStatus(task.status);
  const prevStatus = getPrevStatus(task.status);

  return (
    <div className={`glass-card p-5 rounded-2xl flex flex-col gap-4 relative overflow-hidden transition-all duration-300 ${
      isCompleted ? 'opacity-70 scale-[0.99] border-emerald-500/20' : ''
    }`}>
      {/* Accent gradient strip depending on priority */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${
        task.priority === 'low' ? 'bg-blue-500' :
        task.priority === 'medium' ? 'bg-emerald-500' :
        task.priority === 'high' ? 'bg-amber-500' : 'bg-rose-500'
      }`} />

      {/* Header tags */}
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium uppercase tracking-wider ${getPriorityStyle(task.priority)}`}>
          {task.priority}
        </span>
        <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 capitalize">
          {task.category}
        </span>
      </div>

      {/* Main Info */}
      <div className="flex flex-col gap-1.5 flex-1">
        <div className="flex items-start gap-2.5">
          <button
            onClick={() => onToggleComplete(task.id)}
            className={`mt-1 flex-shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
              isCompleted 
                ? 'bg-emerald-500 border-emerald-500 text-white' 
                : 'border-slate-300 dark:border-zinc-700 hover:border-indigo-400 hover:bg-indigo-500/10'
            }`}
          >
            {isCompleted && (
              <svg className="w-3.5 h-3.5 stroke-[3] fill-none stroke-current" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
          <h3 className={`font-semibold text-lg leading-tight transition-all text-slate-800 dark:text-zinc-100 ${
            isCompleted ? 'line-through text-slate-400 dark:text-zinc-500' : ''
          }`}>
            {task.title}
          </h3>
        </div>
        
        {task.description && (
          <p className={`text-sm leading-relaxed line-clamp-2 ${
            isCompleted ? 'text-slate-400/80 dark:text-zinc-500/80' : 'text-slate-500 dark:text-zinc-400'
          }`}>
            {task.description}
          </p>
        )}
      </div>

      {/* Subtasks Progress */}
      {totalSubtasks > 0 && (
        <div className="flex flex-col gap-1.5 mt-1">
          <div className="flex items-center justify-between text-xs text-slate-400 dark:text-zinc-500">
            <span className="flex items-center gap-1 font-medium">
              <CheckSquare className="w-3.5 h-3.5" />
              Subtasks
            </span>
            <span className="font-semibold">{completedSubtasks}/{totalSubtasks} ({subtaskPercentage}%)</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 dark:bg-indigo-400 rounded-full transition-all duration-500" 
              style={{ width: `${subtaskPercentage}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-zinc-800/60 text-xs mt-2">
        <div className="flex items-center gap-3">
          {task.dueDate && (
            <span className={`flex items-center gap-1 font-medium ${
              isOverdue(task.dueDate) 
                ? 'text-rose-500 animate-pulse' 
                : 'text-slate-400 dark:text-zinc-500'
            }`}>
              <Calendar className="w-3.5 h-3.5" />
              {formatDueDate(task.dueDate)}
            </span>
          )}
          {task.comments.length > 0 && (
            <span className="flex items-center gap-1 font-medium text-slate-400 dark:text-zinc-500">
              <MessageSquare className="w-3.5 h-3.5" />
              {task.comments.length}
            </span>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          {prevStatus && (
            <button
              onClick={() => onStatusChange(task.id, prevStatus)}
              title={`Move back to ${prevStatus.replace('_', ' ')}`}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => onEdit(task)}
            title="Edit Task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 dark:text-zinc-500 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onDelete(task.id)}
            title="Delete Task"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {nextStatus && (
            <button
              onClick={() => onStatusChange(task.id, nextStatus)}
              title={`Move to ${nextStatus.replace('_', ' ')}`}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:text-zinc-500 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
