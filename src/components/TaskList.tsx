import type { Task, TaskPriority, TaskStatus } from '../types/task';
import { Calendar, CheckSquare, Trash2, Edit3, Tag } from 'lucide-react';
import { useState } from 'react';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onToggleComplete: (id: string) => void;
}

type GroupByOption = 'none' | 'status' | 'category' | 'priority';
type SortByOption = 'dueDate' | 'title' | 'priority';

export const TaskList = ({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleComplete
}: TaskListProps) => {
  const [groupBy, setGroupBy] = useState<GroupByOption>('none');
  const [sortBy, setSortBy] = useState<SortByOption>('dueDate');

  // Priority sort mapping
  const priorityWeight = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1
  };

  // Sorting tasks
  const sortTasks = (tasksList: Task[]) => {
    return [...tasksList].sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'priority') {
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return 0;
    });
  };

  const sortedTasks = sortTasks(tasks);

  // Grouping tasks logic
  const getGroupedTasks = () => {
    if (groupBy === 'none') {
      return { 'All Tasks': sortedTasks };
    }

    const groups: Record<string, Task[]> = {};

    sortedTasks.forEach((task) => {
      let key = '';
      if (groupBy === 'status') {
        key = task.status.replace('_', ' ').toUpperCase();
      } else if (groupBy === 'category') {
        key = task.category.toUpperCase();
      } else if (groupBy === 'priority') {
        key = task.priority.toUpperCase();
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(task);
    });

    return groups;
  };

  const groupedTasks = getGroupedTasks();

  const getPriorityBadgeColor = (prio: TaskPriority) => {
    switch (prio) {
      case 'low': return 'bg-blue-500/10 text-blue-500';
      case 'medium': return 'bg-emerald-500/10 text-emerald-500';
      case 'high': return 'bg-amber-500/10 text-amber-500';
      case 'critical': return 'bg-rose-500/15 text-rose-500 border border-rose-500/20';
    }
  };

  const getStatusBadgeColor = (status: TaskStatus) => {
    switch (status) {
      case 'todo': return 'bg-blue-500/10 text-blue-500';
      case 'in_progress': return 'bg-amber-500/10 text-amber-500';
      case 'review': return 'bg-purple-500/10 text-purple-500';
      case 'completed': return 'bg-emerald-500/10 text-emerald-500';
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
      {/* Controls Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Group By</span>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value as GroupByOption)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="none">No Grouping</option>
              <option value="status">Status</option>
              <option value="category">Category</option>
              <option value="priority">Priority</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">Sort By</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortByOption)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="dueDate">Due Date</option>
              <option value="title">Alphabetical</option>
              <option value="priority">Priority</option>
            </select>
          </div>
        </div>

        <span className="text-xs font-bold text-slate-400 dark:text-zinc-500">
          Showing {tasks.length} tasks
        </span>
      </div>

      {/* Group Lists */}
      <div className="flex flex-col gap-6">
        {Object.entries(groupedTasks).map(([groupName, groupTasks]) => (
          <div key={groupName} className="flex flex-col gap-3">
            {/* Group Header */}
            {groupBy !== 'none' && (
              <div className="flex items-center gap-2 px-2">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                <h3 className="text-sm font-extrabold tracking-wider uppercase text-slate-500 dark:text-zinc-400">
                  {groupName} <span className="text-xs font-normal text-slate-400 dark:text-zinc-500">({groupTasks.length})</span>
                </h3>
              </div>
            )}

            {/* List Table / Rows */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-slate-100 dark:border-zinc-800/80">
              {groupTasks.length === 0 ? (
                <div className="p-8 text-center text-xs font-semibold text-slate-400">
                  No tasks matches this grouping
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                  {groupTasks.map((task) => {
                    const isCompleted = task.status === 'completed';
                    const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
                    const totalSubtasks = task.subtasks.length;

                    return (
                      <div 
                        key={task.id} 
                        className={`flex flex-col sm:flex-row sm:items-center justify-between p-4 gap-4 transition-colors hover:bg-slate-50/40 dark:hover:bg-zinc-800/20 ${
                          isCompleted ? 'opacity-60' : ''
                        }`}
                      >
                        {/* Checkbox and Title */}
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <button
                            onClick={() => onToggleComplete(task.id)}
                            className={`mt-1 w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${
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
                          
                          <div className="flex flex-col gap-1 min-w-0">
                            <h4 className={`font-bold text-sm text-slate-800 dark:text-zinc-100 truncate ${
                              isCompleted ? 'line-through text-slate-400 dark:text-zinc-500' : ''
                            }`}>
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-xs text-slate-400 dark:text-zinc-500 truncate max-w-md">
                                {task.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Badges / Stats Columns */}
                        <div className="flex items-center gap-3 sm:gap-5 flex-wrap">
                          {/* Subtasks Progress */}
                          {totalSubtasks > 0 && (
                            <span className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-zinc-500 font-semibold bg-slate-50 dark:bg-zinc-800/30 px-2 py-1 rounded-lg">
                              <CheckSquare className="w-3.5 h-3.5 text-indigo-500" />
                              {completedSubtasks}/{totalSubtasks}
                            </span>
                          )}

                          {/* Category Tag */}
                          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 font-semibold">
                            <Tag className="w-3 h-3 text-slate-400" />
                            <span className="capitalize">{task.category}</span>
                          </span>

                          {/* Priority Badge */}
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wide ${getPriorityBadgeColor(task.priority)}`}>
                            {task.priority}
                          </span>

                          {/* Status Badge (rendered only when not grouped by status) */}
                          {groupBy !== 'status' && (
                            <select
                              value={task.status}
                              onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
                              className={`text-xs px-2 py-1 rounded-full font-bold capitalize tracking-wide cursor-pointer focus:outline-none ${getStatusBadgeColor(task.status)}`}
                            >
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="review">Review</option>
                              <option value="completed">Completed</option>
                            </select>
                          )}

                          {/* Due Date Indicator */}
                          {task.dueDate && (
                            <span className={`flex items-center gap-1 text-xs font-semibold ${
                              new Date(task.dueDate).getTime() < new Date().setHours(0,0,0,0) && !isCompleted
                                ? 'text-rose-500 animate-pulse'
                                : 'text-slate-400 dark:text-zinc-500'
                            }`}>
                              <Calendar className="w-3.5 h-3.5" />
                              {task.dueDate}
                            </span>
                          )}

                          {/* Actions */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => onEdit(task)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-500 dark:text-zinc-500 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDelete(task.id)}
                              title="Delete"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
