import type { Task, TaskStatus } from '../types/task';
import { TaskCard } from './TaskCard';
import { Plus, HelpCircle, AlertCircle, PlayCircle, CheckCircle } from 'lucide-react';
import React, { useState } from 'react';

interface TaskBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: TaskStatus) => void;
  onToggleComplete: (id: string) => void;
  onAddTask: (status?: TaskStatus) => void;
}

export const TaskBoard = ({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onToggleComplete,
  onAddTask
}: TaskBoardProps) => {
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  const columns: { id: TaskStatus; title: string; icon: React.ReactNode; color: string; bg: string }[] = [
    { 
      id: 'todo', 
      title: 'To Do', 
      icon: <HelpCircle className="w-4 h-4 text-blue-500" />,
      color: 'border-blue-500/25 text-blue-500',
      bg: 'from-blue-500/5 to-transparent'
    },
    { 
      id: 'in_progress', 
      title: 'In Progress', 
      icon: <PlayCircle className="w-4 h-4 text-amber-500" />,
      color: 'border-amber-500/25 text-amber-500',
      bg: 'from-amber-500/5 to-transparent'
    },
    { 
      id: 'review', 
      title: 'Review', 
      icon: <AlertCircle className="w-4 h-4 text-purple-500" />,
      color: 'border-purple-500/25 text-purple-500',
      bg: 'from-purple-500/5 to-transparent'
    },
    { 
      id: 'completed', 
      title: 'Completed', 
      icon: <CheckCircle className="w-4 h-4 text-emerald-500" />,
      color: 'border-emerald-500/25 text-emerald-500',
      bg: 'from-emerald-500/5 to-transparent'
    }
  ];

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, columnId: TaskStatus) => {
    e.preventDefault();
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, columnId: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onStatusChange(taskId, columnId);
    }
    setDragOverColumn(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full max-w-6xl mx-auto items-start">
      {columns.map((col) => {
        const columnTasks = tasks.filter((t) => t.status === col.id);
        const isDraggingOver = dragOverColumn === col.id;

        return (
          <div
            key={col.id}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
            className={`flex flex-col gap-4 p-4 rounded-2xl glass-panel bg-gradient-to-b ${col.bg} transition-all duration-300 min-h-[500px] ${
              isDraggingOver ? 'ring-2 ring-indigo-500/30 scale-[1.01] bg-indigo-500/5' : ''
            }`}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800/80">
              <div className="flex items-center gap-2">
                {col.icon}
                <h4 className="font-bold text-sm text-slate-800 dark:text-zinc-200 uppercase tracking-wide">
                  {col.title}
                </h4>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${col.color} bg-slate-50 dark:bg-zinc-800/40`}>
                {columnTasks.length}
              </span>
            </div>

            {/* Quick Add Button */}
            <button
              onClick={() => onAddTask(col.id)}
              className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-zinc-800 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-500 hover:border-indigo-400 dark:hover:text-indigo-400 dark:hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-zinc-900/40 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add task to this column
            </button>

            {/* Tasks list */}
            <div className="flex flex-col gap-4 flex-1 overflow-y-auto max-h-[600px] pr-0.5">
              {columnTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400 dark:text-zinc-600 text-center gap-2">
                  <p className="text-xs font-medium">No tasks here</p>
                  <p className="text-[10px] text-slate-400/80">Drag tasks here or click add button</p>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task.id)}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <TaskCard
                      task={task}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                      onToggleComplete={onToggleComplete}
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
